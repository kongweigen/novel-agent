import { spawn } from 'child_process'
import fs from 'fs-extra'
import path from 'path'

// 执行 claude CLI，返回 Promise<{ response: string, sessionId: string }>
function callClaude(prompt, sessionId = null) {
  return new Promise(async (resolve, reject) => {
    // 创建临时目录
    const tempDir = path.join(process.cwd(), '.test-cli-logs')
    await fs.ensureDir(tempDir)

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const logFile = path.join(tempDir, `claude-${timestamp}.log`)

    const isWindows = process.platform === 'win32'
    const args = [
      '-p', '-',
      '--dangerously-skip-permissions',
      '--output-format=stream-json',
      '--verbose'
    ]

    if (sessionId) {
      args.push('--resume', sessionId)
    }

    console.log(`[执行命令] claude ${args.join(' ')}`)
    console.log(`[日志文件] ${logFile}`)

    const startTime = Date.now()
    let eventCount = 0
    let isFirstAssistantMsg = true

    // 使用 spawn 通过 stdin 传递 prompt（避免 PowerShell 管道编码问题）
    const childProcess = spawn('claude', args, {
      cwd: process.cwd(),
      shell: isWindows ? 'powershell.exe' : '/bin/bash'
    })

    console.log(`[PID] ${childProcess.pid}`)

    let stdoutBuffer = ''
    let stderrBuffer = ''
    let fullResponse = ''
    let newSessionId = sessionId
    let lastDataTime = Date.now()

    // 静默检测 (每30秒)
    const stallCheckInterval = setInterval(() => {
      const elapsed = Math.round((Date.now() - startTime) / 1000)
      console.log(`[⏳] 运行 ${elapsed}s, 事件数: ${eventCount}, 等待首条回复: ${isFirstAssistantMsg}`)
    }, 30000)

    // 通过 stdin 写入 prompt
    childProcess.stdin.write(prompt)
    childProcess.stdin.end()
    // 解析 stream-json
    function parseLine(line) {
      if (!line.trim()) return
      try {
        const json = JSON.parse(line)
        eventCount++

        switch (json.type) {
          case 'system':
            // 提取 session_id
            if (json.session_id) {
              newSessionId = json.session_id
            }
            if (json.subtype === 'init') {
              console.log(`[🚀] 会话初始化 - 模型: ${json.model || 'unknown'}`)
            } else if (json.subtype === 'hook_started') {
              console.log(`[🪝] Hook 开始: ${json.hook_name || 'unknown'}`)
            }
            break

          case 'assistant':
            // 提取 session_id
            if (json.session_id) {
              newSessionId = json.session_id
            }
            if (isFirstAssistantMsg) {
              const elapsed = Math.round((Date.now() - startTime) / 1000)
              console.log(`[🎉] 首条 assistant 消息 (耗时 ${elapsed}s)`)
              isFirstAssistantMsg = false
            }
            if (json.message?.content) {
              for (const block of json.message.content) {
                if (block.type === 'tool_use') {
                  const toolName = block.name || 'unknown'
                  const input = block.input || {}
                  let summary = ''
                  if (toolName === 'Read' && input.file_path) summary = ` -> ${input.file_path}`
                  else if (toolName === 'Write' && input.file_path) summary = ` -> ${input.file_path} (${input.content?.length || 0} chars)`
                  else if (toolName === 'Edit' && input.file_path) summary = ` -> ${input.file_path}`
                  else if (toolName === 'Bash' && input.command) summary = ` -> ${input.command.substring(0, 50)}...`
                  console.log(`[🔧] ${toolName}${summary}`)
                } else if (block.type === 'text' && block.text) {
                  fullResponse += block.text
                  console.log(`[💬] ${block.text.substring(0, 100)}`)
                } else if (block.type === 'thinking' && block.thinking) {
                  console.log(`[💭] ${block.thinking.substring(0, 100)}...`)
                }
              }
            }
            break

          case 'user':
            if (json.message?.content) {
              for (const block of json.message.content) {
                if (block.type === 'tool_result') {
                  const content = block.content || ''
                  const preview = typeof content === 'string' ? content.substring(0, 80) : JSON.stringify(content).substring(0, 80)
                  console.log(block.is_error ? `[❌] ${preview}` : `[✓] ${preview}`)
                }
              }
            }
            break

          case 'content_block_delta':
            if (json.delta?.text) {
              fullResponse += json.delta.text
            }
            break

          case 'result':
            const duration = json.duration_ms ? (json.duration_ms / 1000).toFixed(1) : 'N/A'
            const cost = json.total_cost_usd ? `$${json.total_cost_usd.toFixed(4)}` : 'N/A'
            console.log(`[✅] 完成 (${duration}s, ${cost})`)
            // 如果 fullResponse 为空，尝试从 result 字段提取
            if (!fullResponse && json.result) {
              fullResponse = json.result
              console.log(`[📝] 从 result 字段提取回复 (${fullResponse.length} 字符)`)
            }
            resolve({ response: fullResponse, sessionId: newSessionId })
            break

          default:
            if (json.session_id) {
              newSessionId = json.session_id
            }
        }
      } catch (e) {
        // 非 JSON 行忽略
      }
    }
    // 流式处理 stdout
    let jsonBuffer = ''
    childProcess.stdout.on('data', (data) => {
      const output = data.toString()
      stdoutBuffer += output
      lastDataTime = Date.now()

      // 解析流式 JSON
      jsonBuffer += output
      const lines = jsonBuffer.split('\n')
      jsonBuffer = lines.pop() || ''

      for (const line of lines) {
        parseLine(line)
      }
    })

    childProcess.stderr.on('data', (data) => {
      const output = data.toString()
      stderrBuffer += output
      console.log(`[stderr] ${output.trim().substring(0, 100)}`)
    })

    childProcess.on('error', (err) => {
      clearInterval(stallCheckInterval)
      reject(new Error(`启动 claude 失败: ${err.message}`))
    })

    childProcess.on('close', async (code) => {
      clearInterval(stallCheckInterval)
      const totalDuration = Math.round((Date.now() - startTime) / 1000)

      console.log(`[进程退出] code: ${code}, 耗时: ${totalDuration}s`)

      // 保存日志
      try {
        await fs.writeFile(logFile, stdoutBuffer, 'utf-8')
        console.log(`[📝] 日志已保存: ${logFile}`)
      } catch (e) {
        console.log(`[warn] 保存日志失败: ${e.message}`)
      }

      // 如果还没有 resolve（没有收到 result 事件），手动处理
      if (code !== 0 && !fullResponse) {
        reject(new Error(`claude 进程退出码: ${code}`))
      }
    })
  })
}

// 直接执行默认消息
async function main() {
  console.log('=== Claude CLI 测试 (spawn) ===\n')

  try {
    // 第一条消息
    const prompt1 = `你好，请简单介绍一下你自己`
    console.log(`[发送1] ${prompt1}\n`)
    const result1 = await callClaude(prompt1)

    console.log(`\n[会话ID] ${result1.sessionId}`)
    console.log('\n--- 回复1 ---')
    console.log(result1.response)
    console.log('--------------\n')

    // 第二条消息（测试会话记忆）
    const prompt2 = `我刚才让你介绍的是什么？`
    console.log(`[发送2] ${prompt2} (使用 sessionId: ${result1.sessionId})\n`)
    const result2 = await callClaude(prompt2, result1.sessionId)

    console.log('\n--- 回复2 ---')
    console.log(result2.response)
    console.log('--------------\n')

    // 第三条消息（测试会话记忆）
    const prompt3 = `请介绍一下你的 skills`
    console.log(`[发送3] ${prompt3} (使用 sessionId: ${result2.sessionId})\n`)
    const result3 = await callClaude(prompt3, result2.sessionId)

    console.log('\n--- 回复3 ---')
    console.log(result3.response)
    console.log('--------------\n')
  } catch (err) {
    console.error('调用失败:', err.message)
  }
}

main()