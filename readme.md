# Why this is "Agentic"?

1. Autonomy: You didn't tell the code to read package.json. The LLM decided it needed that file to answer your question.

2. Tool Use: The LLM "reached out" of its digital box to interact with your file system.

3. State Management: The agent maintains the conversation history (the messages array) so it remembers the tool result it just received.