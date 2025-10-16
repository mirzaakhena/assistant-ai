# AI Engine

LangGraph-based AI engine dengan MCP integration untuk orchestration AI Personal Assistant.

## Fitur

- LangGraph ReAct Agent
- Multi-MCP Server integration
- Conversation context management
- **Offline AI dengan Ollama** (llama3.2, qwen2.5, mistral, dll)
- Multi-provider LLM support (Ollama, OpenAI & Anthropic Claude)
- Natural language processing tanpa internet atau dengan cloud AI

## Architecture

```
AI Engine (LangGraph)
    ↓
MCP Adapters
    ↓
┌──────────────┬──────────────┬──────────────┐
│   WhatsApp   │   TodoList   │  Accounting  │
│  MCP Server  │  MCP Server  │  MCP Server  │
└──────────────┴──────────────┴──────────────┘
```

## Installation

```bash
pnpm install
```

## Configuration

Copy `.env.example` ke `.env`:

### Using Ollama (Default - Offline, No API Key!)
```env
LLM_PROVIDER=ollama
OLLAMA_MODEL=llama3.2:3b
OLLAMA_BASE_URL=http://localhost:11434
LLM_TEMPERATURE=0.7
LOG_LEVEL=info
```

**Popular Ollama Models:**
- `llama3.2:3b` - Recommended, cepat & efisien (3GB RAM)
- `llama3.2:1b` - Sangat cepat, RAM minimal (1GB RAM)
- `qwen2.5:3b` - Bagus untuk bahasa Indonesia
- `gemma2:2b` - Efisien dari Google
- `mistral:7b` - Lebih pintar, butuh RAM lebih (8GB RAM)

Download model: `ollama pull llama3.2:3b`

### Using OpenAI (Alternative - Requires API Key)
```env
LLM_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o
LLM_TEMPERATURE=0.7
LOG_LEVEL=info
```

### Using Anthropic Claude (Alternative - Requires API Key)
```env
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_anthropic_api_key_here
ANTHROPIC_MODEL=claude-3-7-sonnet-20250219
LLM_TEMPERATURE=0.7
LOG_LEVEL=info
```

**Supported LLM Providers:**
- `ollama` - Local AI models (default) **FULLY OFFLINE!**
- `openai` - OpenAI GPT models (gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-3.5-turbo)
- `anthropic` - Anthropic Claude models (claude-3-7-sonnet-20250219, claude-3-5-sonnet-20241022)

## Build

```bash
pnpm build
```

## Run

```bash
pnpm start
```

## Development

### Watch mode
```bash
pnpm dev
```

### Type checking
```bash
pnpm typecheck
```

## MCP Server Configuration

MCP servers dikonfigurasi di `src/agent.ts`:

```typescript
const mcpClient = new MultiServerMCPClient({
  mcpServers: {
    whatsapp: {
      command: 'node',
      args: ['path/to/whatsapp-mcp-server'],
      transport: 'stdio',
    },
    // Add more MCP servers here
  },
});
```

## System Prompt

AI personality dan capabilities dikonfigurasi di `src/prompts.ts`.

Edit file tersebut untuk mengubah:
- Conversation style
- Capabilities description
- Guidelines & rules

## Usage Example

```typescript
import { AgentOrchestrator } from './agent.js';

const orchestrator = new AgentOrchestrator();
await orchestrator.initialize();

// Process a message
const response = await orchestrator.processMessage('Send a message to John');

// Stream response
for await (const chunk of orchestrator.streamMessage('What are my tasks?')) {
  console.log(chunk);
}
```

## Extending with New MCP Servers

1. Create new MCP server package
2. Add server configuration in `src/agent.ts`
3. Update system prompt in `src/prompts.ts`
4. Rebuild and restart

## Technical Stack

- **LangGraph**: Agent orchestration
- **LangChain.js**: LLM framework
- **@langchain/mcp-adapters**: MCP integration
- **Ollama** (Default) / **OpenAI GPT-4o** / **Anthropic Claude**: Language models
- **Pino**: Structured logging

## Troubleshooting

### Ollama Connection Error
- Pastikan Ollama sudah terinstall: `ollama --version`
- Pastikan Ollama service sudah running: `ollama serve` (di terminal terpisah)
- Check model sudah di-download: `ollama list`
- Download model jika belum ada: `ollama pull llama3.2:3b`
- Test Ollama: `curl http://localhost:11434/api/tags`

### API Key error (OpenAI/Anthropic)
- Pastikan API key di `.env` valid
- Check LLM_PROVIDER sesuai dengan API key yang digunakan
- Check API quota di OpenAI/Anthropic console

### MCP Server connection failed
- Pastikan MCP server sudah running
- Check path ke MCP server executable
- Lihat log untuk detail error

### Memory issues
- Adjust conversation context window
- Implement conversation pruning
- Monitor token usage
