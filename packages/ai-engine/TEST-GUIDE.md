# AI Engine Testing Guide

Panduan testing AI Engine dengan Ollama.

## 🎯 Test Modes

### 1. Simple Test (Recommended First)
Test koneksi langsung ke Ollama tanpa agent complexity.

**Run:**
```bash
cd packages/ai-engine
pnpm test:simple
```

**What it tests:**
- ✅ Ollama connection
- ✅ Model loading
- ✅ Simple prompt/response
- ✅ Indonesian language support
- ✅ Basic reasoning

**Expected output:**
```
==============================================
  Simple Ollama Connection Test
==============================================

Configuration:
  Model: qwen3:14b
  Base URL: http://localhost:11434
  Temperature: 0.7

[INFO] Connecting to Ollama...
[INFO] ✅ Connected to Ollama successfully!

Test 1: Simple prompt
Prompt: "Halo, siapa nama kamu?"
Response: Halo! Saya adalah Qwen, asisten AI yang dikembangkan...

Test 2: Indonesian language understanding
Prompt: "Jelaskan apa itu AI dalam 2 kalimat"
Response: AI atau Artificial Intelligence adalah...

Test 3: Simple reasoning
Prompt: "Berapa hasil dari 15 + 27?"
Response: 15 + 27 = 42

✅ All tests passed!

Ollama is working correctly with your model.
```

### 2. Standalone Test
Test AI Engine dengan LangGraph (tanpa WhatsApp MCP).

**Note:** Test ini akan gagal karena membutuhkan WhatsApp MCP server. Gunakan untuk test setelah WhatsApp gateway running.

**Run:**
```bash
cd packages/ai-engine
pnpm test:standalone
```

## 📋 Prerequisites

1. **Ollama running**
   ```bash
   ollama serve
   ```

2. **Model downloaded**
   ```bash
   ollama list
   # Should show: qwen3:14b
   ```

3. **Environment configured**
   ```bash
   # Check .env file exists
   cat .env
   ```

## 🚀 Quick Test

**Step 1: Start Ollama (if not already running)**
```bash
ollama serve
```

**Step 2: Run simple test**
```bash
cd packages/ai-engine
pnpm test:simple
```

**Expected result:**
- ✅ Connection successful
- ✅ 3 tests passed
- ✅ Model responding correctly

## 🐛 Troubleshooting

### Ollama not connecting
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Start Ollama if not running
ollama serve
```

### Model not found
```bash
# List downloaded models
ollama list

# Download model if missing
ollama pull qwen3:14b
```

### Slow response
qwen3:14b adalah model 14B parameter, response bisa 10-30 detik tergantung hardware:
- **With GPU**: 2-5 seconds
- **CPU only (16GB RAM)**: 10-20 seconds
- **CPU only (8GB RAM)**: 20-40 seconds

**Tips untuk faster response:**
- Use smaller model: `qwen3:4b` or `qwen3:8b`
- Reduce temperature: `LLM_TEMPERATURE=0.3`
- Use GPU if available

### Out of memory
qwen3:14b membutuhkan minimal **16GB RAM**. Jika RAM tidak cukup:

```bash
# Use smaller model
ollama pull qwen3:8b  # Needs 8GB RAM

# Update .env
OLLAMA_MODEL=qwen3:8b
```

Alternative models for lower RAM:
- `qwen3:4b` - 4GB RAM
- `qwen3:8b` - 8GB RAM
- `llama3.2:3b` - 3GB RAM

## 📊 Performance Tips

### For Best Quality (High RAM/GPU)
```env
OLLAMA_MODEL=qwen3:14b
LLM_TEMPERATURE=0.7
```

### For Balanced Performance (Medium RAM)
```env
OLLAMA_MODEL=qwen3:8b
LLM_TEMPERATURE=0.7
```

### For Speed (Low RAM)
```env
OLLAMA_MODEL=qwen3:4b
LLM_TEMPERATURE=0.5
```

## ✅ Success Criteria

Before proceeding to full integration test:
- [x] Simple test passes
- [x] Model responds correctly
- [x] Indonesian language works
- [x] Response time acceptable
- [x] No memory errors

## 🔄 Next Steps

After simple test passes:
1. Keep Ollama running
2. Test full integration dengan WhatsApp
3. See: `../../README.md` for full integration guide

---

**Ready to test?**
```bash
cd packages/ai-engine
pnpm test:simple
```
