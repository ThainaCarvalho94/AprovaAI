export type ChatSender = 'ai' | 'user'

export type ChatMessage = {
  from: ChatSender
  text: string
}
