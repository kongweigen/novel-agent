import { spawn, ChildProcess } from 'child_process'
import { EventEmitter } from 'events'

export interface ChatResult {
  response: string
  sessionId: string
}

export interface StreamEvent {
  type: string
  content?: string
  sessionId?: string
}

/**
 * ClaudeCodeProvider - 支持多轮对话和流式事件
 */
export class ClaudeCodeProvider extends EventEmitter {
  private process: ChildProcess | null = null
  private sessionId: string | null = null
  private isRunning: boolean = false
  private currentResolve: ((result: ChatResult) => void) | null = null
  private currentReject: ((error: Error) => void) | null = null
  private jsonBuffer: string = ''
  private fullResponse: string = ''

  constructor() {
    super()
  }

  /**
   * 启动 Claude Code 进程
   */
  async start(sessionId?: string): Promise<void> {
    if (this.process) {
      this.stop()
    }

    const args = [
      '-p', '-',
      '--dangerously-skip-permissions',
      '--output-format=stream-json',
      '--verbose'
    ]

    // 支持恢复会话
    if (sessionId) {
      args.push('--resume', sessionId)
    }

    console.log(`[ClaudeCodeProvider] 启动命令: claude ${args.join(' ')}`)
    console.log(`[ClaudeCodeProvider] 工作目录: ${process.cwd()}`)

    console.log(`[ClaudeCodeProvider] 平台: ${process.platform}`)
    const isWindows = process.platform === 'win32'
    // 直接使用 claude 命令，不通过 shell
    this.process = spawn('claude', args, {
      cwd: process.cwd(),
      shell: isWindows ? 'powershell.exe' : '/bin/bash'
    })

    console.log(`[ClaudeCodeProvider] 子进程 PID: ${this.process.pid}`)

    this.process.stdout?.on('data', (data: Buffer) => this.handleStdout(data))
    this.process.stderr?.on('data', (data: Buffer) => this.handleStderr(data))
    this.process.on('error', (err) => this.handleError(err))
    this.process.on('close', (code: number) => this.handleClose(code))

    this.isRunning = true
    console.log('[ClaudeCodeProvider] Started')
  }

  /**
   * 处理 stdout 数据
   */
  private handleStdout(data: Buffer): void {
    const output = data.toString()
    this.jsonBuffer += output

    const lines = this.jsonBuffer.split('\n')
    this.jsonBuffer = lines.pop() || ''

    for (const line of lines) {
      this.parseLine(line)
    }
  }

  /**
   * 处理 stderr 数据
   */
  private handleStderr(data: Buffer): void {
    const output = data.toString()
    if (output) {
      console.log(`[ClaudeCodeProvider stderr] ${output.substring(0, 300)}`)
    }
  }

  /**
   * 处理进程错误
   */
  private handleError(err: Error): void {
    console.error('[ClaudeCodeProvider error]', err)
    this.isRunning = false
    if (this.currentReject) {
      this.currentReject(new Error(`Claude 进程错误: ${err.message}`))
      this.currentReject = null
      this.currentResolve = null
    }
  }

  /**
   * 处理进程关闭
   */
  private handleClose(code: number): void {
    console.log(`[ClaudeCodeProvider] Process exited with code: ${code}`)
    this.isRunning = false
    this.process = null

    // 只有在没有收到响应且进程非正常退出时才报错
    // debugger
    // if (this.currentResolve && !this.fullResponse && code !== 0) {
    //   this.currentReject?.(new Error(`Claude 进程退出，退出码: ${code}`))
    //   this.currentReject = null
    //   this.currentResolve = null
    // }
  }

  /**
   * 解析 JSON 行
   */
  private parseLine(line: string): void {
    if (!line.trim()) return

    try {
      const json = JSON.parse(line)
      console.log(`[ClaudeCodeProvider] 解析事件: ${json.type}, subtype: ${json.subtype || 'none'}`)

      switch (json.type) {
        case 'system':
          if (json.session_id) {
            this.sessionId = json.session_id
            console.log(`[ClaudeCodeProvider] sessionId 更新: ${this.sessionId}`)
          }
          if (json.subtype === 'init') {
            console.log(`[ClaudeCodeProvider] 初始化完成, 模型: ${json.model}`)
            this.emit('system-init', json.model)
          }
          break

        case 'assistant':
          if (json.session_id) {
            this.sessionId = json.session_id
          }
          // 提取文本内容
          if (json.message?.content) {
            for (const block of json.message.content) {
              if (block.type === 'text' && block.text) {
                this.fullResponse += block.text
                this.emit('content', block.text)
              } else if (block.type === 'tool_use') {
                this.emit('tool', { name: block.name, input: block.input })
              }
            }
          }
          break

        case 'content_block_delta':
          if (json.delta?.text) {
            this.fullResponse += json.delta.text
            this.emit('content', json.delta.text)
          }
          break

        case 'user':
          // 工具结果
          if (json.message?.content) {
            for (const block of json.message.content) {
              if (block.type === 'tool_result') {
                this.emit('tool-result', {
                  content: block.content,
                  is_error: block.is_error
                })
              }
            }
          }
          break

        case 'result':
          console.log(`[ClaudeCodeProvider] result 事件, response长度: ${(this.fullResponse || json.result || '').length}`)
          // 完成
          // 如果 fullResponse 为空，尝试从 result 字段提取
          const response = this.fullResponse || json.result || ''
          console.log(`[ClaudeCodeProvider] 最终 response: ${response}`)

          const result: ChatResult = {
            response: response,
            sessionId: this.sessionId || ''
          }

          this.emit('result', result)

          if (this.currentResolve) {
            this.currentResolve(result)
            this.currentResolve = null
            this.currentReject = null
          }
          break
      }

      // 始终更新 sessionId
      if (json.session_id) {
        this.sessionId = json.session_id
      }
    } catch (e) {
      // 非 JSON 行忽略
    }
  }

  /**
   * 发送消息并获取响应
   */
  async chat(message: string, sessionId?: string): Promise<ChatResult> {
    console.log(`[ClaudeCodeProvider] chat() 开始, message长度: ${message.length}, sessionId: ${sessionId || 'none'}`)

    // 启动新进程
    await this.start(sessionId || undefined)

    return new Promise((resolve, reject) => {
      if (!this.process || !this.process.stdin) {
        console.error(`[ClaudeCodeProvider] 进程不可用`)
        reject(new Error('Claude 进程未运行'))
        return
      }

      this.currentResolve = resolve
      this.currentReject = reject
      this.fullResponse = ''

      // 立即写入 stdin（与 test-claude.js 一致）
      console.log(`[ClaudeCodeProvider] 写入 stdin, message: ${message.substring(0, 50)}...`)
      this.process.stdin.write(message)
      this.process.stdin.end()
      console.log(`[ClaudeCodeProvider] stdin 已写入并结束，等待响应...`)
    })
  }

  /**
   * 流式发送消息
   */
  async *chatStream(message: string, sessionId?: string): AsyncGenerator<string> {
    const result = await this.chat(message, sessionId)
    yield result.response
  }

  /**
   * 停止进程
   */
  stop(): void {
    if (this.process) {
      this.process.stdin?.end()
      this.process.kill()
      this.process = null
    }
    this.isRunning = false
    this.sessionId = null
    this.jsonBuffer = ''
    this.fullResponse = ''
    console.log('[ClaudeCodeProvider] Stopped')
  }

  /**
   * 检查是否运行中
   */
  getIsRunning(): boolean {
    return this.isRunning
  }

  /**
   * 获取当前 sessionId
   */
  getSessionId(): string | null {
    return this.sessionId
  }
}

export function createClaudeCodeProvider(): ClaudeCodeProvider {
  return new ClaudeCodeProvider()
}
