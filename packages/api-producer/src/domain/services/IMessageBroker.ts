export interface IMessageBroker {
  publish(queue: string, message: string): void;
}