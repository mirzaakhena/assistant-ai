# Ollama Setup Guide

Panduan lengkap untuk setup Ollama sebagai AI offline untuk assistant-ai project.

## 🎯 Apa itu Ollama?

Ollama adalah platform untuk menjalankan Large Language Models (LLM) secara lokal di komputer Anda. Dengan Ollama:
- ✅ **100% Offline** - Tidak perlu internet untuk AI
- ✅ **Privacy** - Data tidak pernah keluar dari komputer Anda
- ✅ **No API Cost** - Tidak perlu bayar API key
- ✅ **Fast** - Response langsung tanpa network latency

## 📥 Installation

### Windows
1. Download installer dari [ollama.com/download](https://ollama.com/download)
2. Jalankan installer `OllamaSetup.exe`
3. Ollama akan otomatis running di background

### macOS
```bash
# Download dan install
curl -fsSL https://ollama.com/install.sh | sh

# Atau via Homebrew
brew install ollama
```

### Linux
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

## 🔍 Verify Installation

```bash
# Check version
ollama --version

# Check service
ollama serve
# Jika sudah running akan muncul "Error: listen tcp 127.0.0.1:11434: bind: address already in use"
# Itu normal, artinya Ollama sudah running
```

## 📦 Download AI Models

### Recommended Models untuk WhatsApp Assistant

#### 1. llama3.2:3b (Recommended)
```bash
ollama pull llama3.2:3b
```
- **Size**: ~2GB
- **RAM**: 4GB minimum
- **Speed**: Cepat
- **Quality**: Bagus untuk conversation
- **Best for**: General purpose assistant

#### 2. llama3.2:1b (Super Fast)
```bash
ollama pull llama3.2:1b
```
- **Size**: ~1GB
- **RAM**: 2GB minimum
- **Speed**: Sangat cepat
- **Quality**: Cukup baik untuk simple tasks
- **Best for**: Low-end devices, quick responses

#### 3. qwen2.5:3b (Indonesian Language)
```bash
ollama pull qwen2.5:3b
```
- **Size**: ~2GB
- **RAM**: 4GB minimum
- **Speed**: Cepat
- **Quality**: Excellent untuk Bahasa Indonesia
- **Best for**: Indonesian conversation

#### 4. gemma2:2b (Efficient)
```bash
ollama pull gemma2:2b
```
- **Size**: ~1.6GB
- **RAM**: 3GB minimum
- **Speed**: Cepat
- **Quality**: Bagus, efficient
- **Best for**: Balanced performance

#### 5. mistral:7b (Smart)
```bash
ollama pull mistral:7b
```
- **Size**: ~4.1GB
- **RAM**: 8GB minimum
- **Speed**: Medium
- **Quality**: Sangat bagus
- **Best for**: Complex reasoning, detailed responses

## 📋 List Downloaded Models

```bash
ollama list
```

Output example:
```
NAME            ID              SIZE    MODIFIED
llama3.2:3b     a80c4f17acd5    2.0 GB  2 hours ago
qwen2.5:3b      f6b669a9a170    1.9 GB  1 day ago
```

## 🧪 Test Model

```bash
# Interactive chat
ollama run llama3.2:3b

# Test dengan command
ollama run llama3.2:3b "Halo, siapa nama kamu?"
```

## ⚙️ Configuration untuk Assistant-AI

Edit `.env` file di `packages/ai-engine/.env`:

```env
# LLM Provider
LLM_PROVIDER=ollama

# Ollama Configuration
OLLAMA_MODEL=llama3.2:3b
OLLAMA_BASE_URL=http://localhost:11434
LLM_TEMPERATURE=0.7

# Logging
LOG_LEVEL=info
```

## 🚀 Running Ollama

### Method 1: Auto-start (Recommended)
Ollama biasanya otomatis start setelah installation. Check dengan:
```bash
curl http://localhost:11434/api/tags
```

### Method 2: Manual Start
Jika Ollama tidak running:
```bash
ollama serve
```

Keep terminal ini tetap running.

## 🔧 Advanced Configuration

### Change Default Port
```bash
# Linux/Mac
OLLAMA_HOST=0.0.0.0:8080 ollama serve

# Windows (PowerShell)
$env:OLLAMA_HOST="0.0.0.0:8080"
ollama serve
```

Update `.env`:
```env
OLLAMA_BASE_URL=http://localhost:8080
```

### GPU Acceleration
Ollama otomatis detect dan gunakan GPU jika tersedia:
- **NVIDIA GPU**: CUDA support built-in
- **AMD GPU**: ROCm support (Linux)
- **Apple Silicon**: Metal acceleration

Check GPU usage:
```bash
# Sambil running model
nvidia-smi  # NVIDIA
rocm-smi    # AMD
```

## 📊 Performance Tips

### Optimize for Speed
```env
# Gunakan model lebih kecil
OLLAMA_MODEL=llama3.2:1b

# Lower temperature untuk response lebih konsisten
LLM_TEMPERATURE=0.3
```

### Optimize for Quality
```env
# Gunakan model lebih besar
OLLAMA_MODEL=mistral:7b

# Higher temperature untuk response lebih creative
LLM_TEMPERATURE=0.8
```

### Optimize for Indonesian
```env
# Gunakan Qwen yang bagus untuk Bahasa Indonesia
OLLAMA_MODEL=qwen2.5:3b
LLM_TEMPERATURE=0.7
```

## 🐛 Troubleshooting

### Ollama tidak bisa connect
```bash
# Check service
curl http://localhost:11434/api/tags

# Restart Ollama
pkill ollama
ollama serve
```

### Model tidak ada
```bash
# List models
ollama list

# Pull model
ollama pull llama3.2:3b
```

### Out of Memory
- Gunakan model lebih kecil: `llama3.2:1b`
- Close aplikasi lain
- Check RAM usage: `htop` (Linux/Mac) atau Task Manager (Windows)

### Slow Response
- Gunakan model lebih kecil
- Check GPU acceleration
- Lower `LLM_TEMPERATURE`

## 📚 Resources

- [Ollama Official Site](https://ollama.com/)
- [Ollama GitHub](https://github.com/ollama/ollama)
- [Model Library](https://ollama.com/library)
- [Ollama Blog](https://ollama.com/blog)

## 🔄 Update Ollama

### Windows
Re-download installer dari [ollama.com/download](https://ollama.com/download)

### macOS/Linux
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

## 🗑️ Uninstall Model

```bash
# Remove specific model
ollama rm llama3.2:3b

# Check remaining models
ollama list
```

## 💡 Tips

1. **Start small**: Mulai dengan `llama3.2:1b`, test dulu, baru upgrade ke model lebih besar
2. **Indonesian support**: `qwen2.5:3b` excellent untuk Bahasa Indonesia
3. **Keep it running**: Ollama service sebaiknya auto-start untuk best performance
4. **Monitor RAM**: Model 3B butuh ~4GB RAM, 7B butuh ~8GB RAM
5. **GPU helps**: Dengan GPU, response bisa 10x lebih cepat

---

Need help? Check [Assistant-AI README](./README.md) atau create issue di repository.
