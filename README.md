# AI Personal Assistant

AI Personal Assistant berbasis WhatsApp yang menggunakan Model Context Protocol (MCP) dan LangGraph untuk mengelola todo list, reminder, dan accounting.

## 🎯 Fitur Utama

### Phase 1 (MVP) - Saat Ini
- ✅ Integrasi WhatsApp via MCP Server
- ✅ AI Agent dengan LangGraph
- ✅ **Offline AI dengan Ollama** (llama3.2, qwen2.5, mistral, dll)
- ✅ Konversasi natural tanpa internet
- ✅ Send/receive WhatsApp messages
- ✅ Search contacts & chats
- ✅ Multi-provider LLM support (Ollama, OpenAI & Anthropic)

### Phase 2 - Coming Soon
- 🔜 Todo List Management via MCP
- 🔜 Reminder System dengan Cronjob
- 🔜 Expense Tracking & Accounting
- 🔜 Monthly financial summaries

## 🏗️ Arsitektur

```
User (WhatsApp)
    ↓
WhatsApp MCP Server
    ↓
LangGraph Agent (AI Engine)
    ↓
Ollama (Offline) / OpenAI / Anthropic Claude
```

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- **Ollama** ([Download here](https://ollama.com/download)) - **Recommended untuk offline AI**
- Chrome/Chromium (untuk WhatsApp Web)

**Optional (jika ingin menggunakan cloud AI):**
- OpenAI API Key ([Get one here](https://platform.openai.com/api-keys))
- Anthropic API Key ([Get one here](https://console.anthropic.com/))

### Installation

1. Clone repository
```bash
git clone <repository-url>
cd assistant-ai
```

2. Install dependencies
```bash
pnpm install
```

3. Install dan setup Ollama (untuk offline AI)
```bash
# Download Ollama dari https://ollama.com/download
# Setelah install, download model:
ollama pull llama3.2:3b
```

4. Setup environment variables
```bash
cp .env.example .env
# Default config sudah menggunakan Ollama, tidak perlu API key!
```

5. Build packages
```bash
pnpm build
```

### Running the Application

1. Start WhatsApp MCP Server (Terminal 1)
```bash
cd packages/whatsapp-gateway
pnpm start
```

Scan QR code yang muncul dengan WhatsApp Anda.

2. Start AI Engine (Terminal 2)
```bash
cd packages/ai-engine
pnpm start
```

## 📦 Project Structure

```
assistant-ai/
├── packages/
│   ├── whatsapp-gateway/     # WhatsApp MCP Server
│   │   ├── src/
│   │   │   ├── index.ts      # Main MCP server
│   │   │   ├── whatsapp.ts   # WhatsApp client wrapper
│   │   │   ├── tools.ts      # MCP tool definitions
│   │   │   └── logger.ts     # Logging configuration
│   │   └── package.json
│   │
│   └── ai-engine/            # LangGraph AI Engine
│       ├── src/
│       │   ├── index.ts      # Entry point
│       │   ├── agent.ts      # LangGraph orchestrator
│       │   ├── prompts.ts    # System prompts
│       │   └── logger.ts     # Logging configuration
│       └── package.json
│
├── package.json              # Root workspace config
├── pnpm-workspace.yaml       # pnpm workspace config
├── tsconfig.json             # TypeScript config
├── .env.example              # Environment variables template
└── README.md                 # This file
```

## 🔧 Development

### Build all packages
```bash
pnpm build
```

### Watch mode (development)
```bash
pnpm dev
```

### Type checking
```bash
pnpm typecheck
```

### Clean build artifacts
```bash
pnpm clean
```

## 📚 Available MCP Tools

### WhatsApp Tools

1. **send_message**
   - Mengirim pesan WhatsApp ke kontak atau group
   - Parameters: `phoneNumber`, `message`

2. **get_messages**
   - Mengambil history pesan dari chat
   - Parameters: `phoneNumber`, `limit` (default: 10)

3. **get_chats**
   - Mendapatkan list chat terbaru
   - Parameters: `limit` (default: 20)

4. **search_contacts**
   - Mencari kontak berdasarkan nama atau nomor
   - Parameters: `query`

## 🤖 AI Agent Capabilities

AI Assistant dapat:
- Berkomunikasi via WhatsApp dengan natural language
- Membalas pesan secara otomatis
- Mencari dan mengelola kontak
- Mengakses history chat

### Planned Features (Phase 2)
- Membuat dan mengelola todo list
- Set reminder untuk event penting
- Mencatat pengeluaran harian
- Generate summary keuangan bulanan

## ⚙️ Configuration

### Environment Variables

Copy `.env.example` ke `.env` dan atur nilai berikut:

#### Menggunakan Ollama (Default - Offline, No API Key Needed!)
```env
LLM_PROVIDER=ollama
OLLAMA_MODEL=llama3.2:3b
OLLAMA_BASE_URL=http://localhost:11434
LLM_TEMPERATURE=0.7
LOG_LEVEL=info
```

**Popular Ollama Models:**
- `llama3.2:3b` (3B params) - Recommended, cepat & efisien
- `llama3.2:1b` (1B params) - Sangat cepat, RAM minimal
- `qwen2.5:3b` (3B params) - Bagus untuk bahasa Indonesia
- `gemma2:2b` (2B params) - Efisien dari Google
- `mistral:7b` (7B params) - Lebih pintar, butuh RAM lebih

Download model: `ollama pull <model-name>`

#### Menggunakan OpenAI (Alternative - Requires API Key)
```env
LLM_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o
LLM_TEMPERATURE=0.7
LOG_LEVEL=info
```

#### Menggunakan Anthropic Claude (Alternative - Requires API Key)
```env
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_anthropic_api_key_here
ANTHROPIC_MODEL=claude-3-7-sonnet-20250219
LLM_TEMPERATURE=0.7
LOG_LEVEL=info
```

**Available LLM Providers:**
- `ollama` - Local AI models (default) **NO API KEY, FULLY OFFLINE!**
  - Models: llama3.2, qwen2.5, gemma2, mistral, dll
- `openai` - OpenAI GPT models (cloud)
  - Models: gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-3.5-turbo
- `anthropic` - Anthropic Claude models (cloud)
  - Models: claude-3-7-sonnet-20250219, claude-3-5-sonnet-20241022

### WhatsApp Session

- Session data disimpan di `.wwebjs_auth/`
- Setelah scan QR pertama kali, session akan tersimpan
- Tidak perlu scan QR lagi kecuali logout atau session expired

## 🔐 Security & Privacy

- WhatsApp session data disimpan lokal
- **Default menggunakan Ollama** - Semua AI processing dilakukan offline di komputer Anda
- **No data sent to cloud** - 100% private saat menggunakan Ollama
- API keys tidak pernah di-commit ke repository
- Gunakan `.env` untuk menyimpan credentials
- Jika menggunakan OpenAI/Anthropic, data hanya dikirim saat diperlukan

## 🐛 Troubleshooting

### QR Code tidak muncul
- Pastikan Chrome/Chromium terinstall
- Check log untuk error messages
- Hapus folder `.wwebjs_auth/` dan coba lagi

### Agent tidak merespon
- **Jika menggunakan Ollama**: Pastikan Ollama sudah running (`ollama serve`)
- Pastikan model sudah di-download (`ollama list`)
- Check OLLAMA_BASE_URL accessible (default: http://localhost:11434)
- **Jika menggunakan OpenAI/Anthropic**:
  - Pastikan API key valid
  - Check LLM_PROVIDER di .env sesuai dengan provider yang digunakan
  - Check koneksi internet
- Lihat log untuk error details

### Build errors
- Pastikan Node.js version >= 18.0.0
- Hapus `node_modules` dan `pnpm-lock.yaml`
- Run `pnpm install` lagi

## 🗺️ Roadmap

### Phase 1 (Current) - MVP
- [x] WhatsApp MCP Server integration
- [x] LangGraph agent setup
- [x] Basic conversation flow
- [x] Project documentation

### Phase 2 - MCP Services
- [ ] TodoList MCP Server
- [ ] Reminder MCP Server
- [ ] Accounting MCP Server
- [ ] Integration with AI Engine

### Phase 3 - Advanced Features
- [ ] Multi-user support
- [ ] Web dashboard
- [ ] Analytics & insights
- [ ] Voice message support

## 📄 License

Private project - All rights reserved

## 👥 Contributing

This is a private project. Contact the maintainer for contribution guidelines.

## 📞 Support

For issues or questions, please create an issue in the repository.
