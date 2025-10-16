# Qwen3 Setup Guide untuk RAM 32GB

Panduan khusus untuk setup Qwen3 models dengan RAM 32GB.

## 🎯 Kenapa Qwen3?

Qwen3 adalah model AI dari Alibaba Cloud yang:
- ✅ **Excellent untuk Bahasa Indonesia**
- ✅ **Multilingual** - Support 30+ languages
- ✅ **Fast** - Optimized untuk speed
- ✅ **Smart** - State-of-the-art performance
- ✅ **Long context** - Up to 256K tokens (qwen3:30b)

## 📊 Qwen3 Models Comparison (untuk RAM 32GB)

| Model | Size | RAM Usage | Free RAM | Context | Speed | Quality | Best For |
|-------|------|-----------|----------|---------|-------|---------|----------|
| qwen3:4b | 2.5GB | ~4GB | ~28GB | 256K | ⚡⚡⚡⚡⚡ | ⭐⭐⭐ | Quick tasks |
| qwen3:8b | 5.2GB | ~8GB | ~24GB | 40K | ⚡⚡⚡⚡ | ⭐⭐⭐⭐ | Balanced |
| **qwen3:14b** ⭐ | 9.3GB | ~14GB | ~18GB | 40K | ⚡⚡⚡ | ⭐⭐⭐⭐⭐ | **RECOMMENDED** |
| qwen3:30b | 19GB | ~26GB | ~6GB | 256K | ⚡⚡ | ⭐⭐⭐⭐⭐ | Max quality |
| qwen3:32b | 20GB | ~28GB | ~4GB | 40K | ⚡⚡ | ⭐⭐⭐⭐⭐ | Max performance |

## 🎯 Rekomendasi untuk RAM 32GB

### 1. qwen3:14b - RECOMMENDED ⭐

**Perfect balance antara speed, quality, dan RAM usage**

```bash
# Download model
ollama pull qwen3:14b

# Test model
ollama run qwen3:14b "Halo, perkenalkan dirimu dalam bahasa Indonesia"
```

**Specifications:**
- **Size**: 9.3GB
- **RAM Usage**: ~14GB
- **Free RAM**: ~18GB (cukup untuk OS + apps)
- **Context Window**: 40K tokens
- **Speed**: Fast (3-5 detik per response)
- **Quality**: Excellent

**Best for:**
- ✅ Daily WhatsApp assistant
- ✅ Bahasa Indonesia conversation
- ✅ Multi-tasking (browser, VS Code, etc)
- ✅ Long conversations
- ✅ Complex reasoning

### 2. qwen3:8b - Alternative (Lebih Cepat)

**Jika prioritas speed over quality**

```bash
ollama pull qwen3:8b
```

**Specifications:**
- **Size**: 5.2GB
- **RAM Usage**: ~8GB
- **Speed**: Very Fast (1-3 detik)
- **Quality**: Very Good

**Best for:**
- ✅ Quick responses
- ✅ Simple conversations
- ✅ Running multiple AI models simultaneously

### 3. qwen3:30b - Alternative (Maximum Quality)

**Jika prioritas quality over speed & mau context panjang**

```bash
ollama pull qwen3:30b
```

**Specifications:**
- **Size**: 19GB
- **RAM Usage**: ~26GB (HEAVY!)
- **Context Window**: 256K tokens (MASSIVE!)
- **Speed**: Slower (10-15 detik)
- **Quality**: Best-in-class

**Best for:**
- ✅ Complex reasoning tasks
- ✅ Very long conversations
- ✅ Document analysis
- ⚠️ Close other apps untuk free up RAM

## 🚀 Quick Setup

### Step 1: Download Model

```bash
# Recommended untuk RAM 32GB
ollama pull qwen3:14b
```

Wait ~5-10 menit untuk download (9.3GB).

### Step 2: Test Model

```bash
# Interactive test
ollama run qwen3:14b

# Quick test
ollama run qwen3:14b "Jelaskan apa itu AI dalam bahasa Indonesia"
```

### Step 3: Configure Assistant-AI

Edit `packages/ai-engine/.env`:

```env
LLM_PROVIDER=ollama
OLLAMA_MODEL=qwen3:14b
OLLAMA_BASE_URL=http://localhost:11434
LLM_TEMPERATURE=0.7
LOG_LEVEL=info
```

### Step 4: Run Application

```bash
# Terminal 1: WhatsApp Gateway
cd packages/whatsapp-gateway
pnpm start

# Terminal 2: AI Engine
cd packages/ai-engine
pnpm start
```

## 🎨 Optimize untuk Use Case

### For Bahasa Indonesia (Recommended)

```env
OLLAMA_MODEL=qwen3:14b
LLM_TEMPERATURE=0.7
```

Qwen3 sangat bagus untuk Bahasa Indonesia!

### For Speed

```env
OLLAMA_MODEL=qwen3:8b
LLM_TEMPERATURE=0.5
```

Faster responses, tetap berkualitas.

### For Quality

```env
OLLAMA_MODEL=qwen3:30b
LLM_TEMPERATURE=0.8
```

Best quality, lebih creative, context sangat panjang.

### For Creative Conversations

```env
OLLAMA_MODEL=qwen3:14b
LLM_TEMPERATURE=0.9
```

More creative, varied responses.

### For Consistent Responses

```env
OLLAMA_MODEL=qwen3:14b
LLM_TEMPERATURE=0.3
```

More deterministic, focused responses.

## 🔍 Monitoring RAM Usage

### Windows
```powershell
# Task Manager -> Performance -> Memory
# Atau PowerShell:
Get-Counter '\Memory\Available MBytes'
```

### Linux
```bash
free -h
htop
```

### macOS
```bash
vm_stat
# Atau Activity Monitor
```

## ⚡ Performance Tips

### 1. Close Unnecessary Apps

Untuk optimal performance dengan qwen3:14b atau qwen3:30b:
```
Close:
- Chrome tabs yang tidak perlu
- VS Code jika tidak coding
- Other heavy applications
```

### 2. Use GPU if Available

Qwen3 akan otomatis gunakan GPU jika tersedia:
- **NVIDIA GPU**: CUDA support
- **AMD GPU**: ROCm support (Linux)
- **Apple Silicon**: Metal acceleration

Check GPU usage:
```bash
# NVIDIA
nvidia-smi

# AMD (Linux)
rocm-smi

# Apple
# Activity Monitor -> GPU History
```

### 3. Adjust Model Based on Load

**Heavy multitasking**:
```env
OLLAMA_MODEL=qwen3:8b  # Use smaller model
```

**Focused work**:
```env
OLLAMA_MODEL=qwen3:14b  # Use recommended model
```

**Maximum quality needed**:
```env
OLLAMA_MODEL=qwen3:30b  # Use largest model
```

## 🧪 Benchmark Results (Estimasi)

**Response Time (approximate):**

| Task | qwen3:8b | qwen3:14b | qwen3:30b |
|------|----------|-----------|-----------|
| Simple question | 1-2s | 3-4s | 8-10s |
| Complex reasoning | 3-5s | 6-8s | 15-20s |
| Long response | 5-7s | 10-12s | 25-30s |

*Actual performance depends on your CPU/GPU*

## 🐛 Troubleshooting

### Model Too Slow

**Solution 1**: Use smaller model
```bash
ollama pull qwen3:8b
```

**Solution 2**: Adjust temperature
```env
LLM_TEMPERATURE=0.5  # Faster, more focused
```

**Solution 3**: Check GPU usage
```bash
nvidia-smi  # Should show ollama using GPU
```

### Out of Memory

**Symptoms**:
- System lag
- Ollama crashes
- Slow response

**Solution**:
```bash
# Switch to smaller model
ollama rm qwen3:14b
ollama pull qwen3:8b

# Update .env
OLLAMA_MODEL=qwen3:8b
```

### Context Too Short (qwen3:8b/14b)

Jika butuh context lebih panjang:
```bash
ollama pull qwen3:30b  # 256K context!
```

Update .env:
```env
OLLAMA_MODEL=qwen3:30b
```

## 📊 When to Use Which Model

### qwen3:8b
- ✅ Quick responses needed
- ✅ Running other heavy apps
- ✅ Simple conversations
- ✅ Testing & development

### qwen3:14b ⭐
- ✅ Daily use (RECOMMENDED)
- ✅ Bahasa Indonesia
- ✅ Good balance
- ✅ Multi-tasking OK

### qwen3:30b
- ✅ Complex tasks
- ✅ Long conversations
- ✅ Document analysis
- ✅ Maximum quality needed
- ⚠️ Close other apps first

## 🔄 Switching Models

Easy! Just pull new model and update .env:

```bash
# Pull new model
ollama pull qwen3:30b

# Update .env
OLLAMA_MODEL=qwen3:30b

# Restart AI engine
cd packages/ai-engine
pnpm start
```

## 💡 Pro Tips

1. **Start with qwen3:14b** - Perfect untuk kebanyakan use cases
2. **Monitor RAM** - Pastikan masih ada 10GB+ free
3. **GPU helps a lot** - Response bisa 5x lebih cepat
4. **Adjust temperature** - 0.7 bagus untuk conversation
5. **Context matters** - qwen3:30b punya 256K context untuk long chats

## 📚 Resources

- [Qwen Blog](https://qwenlm.github.io/)
- [Ollama Qwen Models](https://ollama.com/library/qwen3)
- [Assistant-AI Main README](./README.md)
- [Ollama Setup Guide](./OLLAMA-SETUP.md)

---

**Recommendation Summary untuk RAM 32GB:**
- **Best Choice**: `qwen3:14b` ⭐
- **Fastest**: `qwen3:8b`
- **Best Quality**: `qwen3:30b`

Selamat mencoba! 🚀
