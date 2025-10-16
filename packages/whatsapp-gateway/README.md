# WhatsApp MCP Server

Model Context Protocol (MCP) server untuk integrasi WhatsApp dengan AI Agent.

## Fitur

- Send WhatsApp messages
- Receive & read messages
- Search contacts
- List recent chats
- Get message history

## MCP Tools

### 1. send_message
Mengirim pesan WhatsApp ke kontak atau group.

**Parameters:**
- `phoneNumber` (string): Nomor telepon dalam format internasional (e.g., 628123456789)
- `message` (string): Teks pesan yang akan dikirim

**Example:**
```json
{
  "phoneNumber": "628123456789",
  "message": "Hello from AI Assistant!"
}
```

### 2. get_messages
Mendapatkan history pesan dari chat tertentu.

**Parameters:**
- `phoneNumber` (string): Nomor telepon atau chat ID
- `limit` (number, optional): Jumlah pesan yang akan diambil (default: 10)

**Example:**
```json
{
  "phoneNumber": "628123456789",
  "limit": 20
}
```

### 3. get_chats
Mendapatkan daftar chat terbaru.

**Parameters:**
- `limit` (number, optional): Jumlah chat yang akan diambil (default: 20)

**Example:**
```json
{
  "limit": 10
}
```

### 4. search_contacts
Mencari kontak berdasarkan nama atau nomor telepon.

**Parameters:**
- `query` (string): Kata kunci pencarian

**Example:**
```json
{
  "query": "John"
}
```

## Installation

```bash
pnpm install
```

## Build

```bash
pnpm build
```

## Run

```bash
pnpm start
```

Scan QR code yang muncul dengan WhatsApp Anda.

## Configuration

Session data WhatsApp disimpan di folder `.wwebjs_auth/`.

## Technical Details

- **Library**: whatsapp-web.js
- **Transport**: stdio (for MCP communication)
- **Authentication**: QR code scan (pertama kali)
- **Session**: Local persistent storage

## Troubleshooting

### QR Code tidak muncul
```bash
# Hapus session data dan coba lagi
rm -rf .wwebjs_auth/
pnpm start
```

### Chrome not found error
Pastikan Chrome atau Chromium terinstall di sistem Anda.

### Connection timeout
- Check koneksi internet
- Pastikan WhatsApp tidak terbuka di browser lain
- Coba restart server
