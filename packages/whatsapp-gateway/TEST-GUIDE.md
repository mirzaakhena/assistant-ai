# WhatsApp Gateway Testing Guide

Panduan untuk test WhatsApp Gateway secara standalone tanpa AI Engine.

## 🎯 Test Modes

Ada 2 mode testing yang tersedia:

### 1. Interactive Mode (Recommended)
Mode interaktif dengan menu untuk test berbagai operasi.

### 2. Standalone Mode
Mode simple untuk verify koneksi dan monitoring messages.

## 🚀 Running Tests

### Prerequisites
- WhatsApp account
- Phone untuk scan QR code
- Chrome/Chromium terinstall

### Interactive Test

```bash
cd packages/whatsapp-gateway
pnpm test:interactive
```

**Features:**
- ✅ List recent chats
- ✅ Search contacts
- ✅ Get messages from chat
- ✅ Send messages
- ✅ Interactive menu

**Sample Session:**
```
==============================================
  WhatsApp Gateway Interactive Test
==============================================

[INFO] Initializing WhatsApp client...
[INFO] Please scan QR code with your phone when it appears

█████████████████████████████████
█████████████████████████████████
███ ▄▄▄▄▄ █▀ █▀▀██ █ ▄▄▄▄▄ ███
███ █   █ █▀▀▀ ▀█▄█ █   █ ███
... (scan dengan WhatsApp)

✅ WhatsApp connected successfully!

==============================================
Available Commands:
1. List recent chats
2. Search contacts
3. Get messages from a chat
4. Send a message
5. Exit
==============================================

Enter your choice (1-5):
```

### Standalone Test

```bash
cd packages/whatsapp-gateway
pnpm test:standalone
```

**Features:**
- ✅ Auto-connect to WhatsApp
- ✅ List 5 recent chats
- ✅ Monitor incoming messages
- ✅ Simple verification

**Sample Output:**
```
[INFO] === WhatsApp Gateway Standalone Test ===
[INFO] Initializing WhatsApp client...
[INFO] QR Code received, scan with your WhatsApp:

█████████████████████████████████
... (scan QR code)

[INFO] WhatsApp client is ready!
[INFO] Client is ready to use

[INFO] === Test 1: Getting recent chats ===
[INFO] Found 5 chats:
[INFO] 1. John Doe (Contact)
[INFO]    Last: Hey, how are you?...
[INFO] 2. Family Group (Group)
[INFO]    Last: See you tomorrow!...

[INFO] === Manual Testing Mode ===
[INFO] WhatsApp client is running. You can now:
[INFO] 1. Send messages from your phone to test receiving
[INFO] 2. Check chats are syncing properly
[INFO] 3. Press Ctrl+C to stop

[INFO] === Listening for incoming messages... ===
```

## 📋 Test Checklist

### Basic Tests
- [ ] WhatsApp QR code appears
- [ ] Successfully scan QR code
- [ ] Client shows "ready" status
- [ ] Can list recent chats
- [ ] Can search contacts

### Message Tests
- [ ] Can retrieve message history
- [ ] Can send message to contact
- [ ] Can send message to group
- [ ] Incoming messages are received

### Session Tests
- [ ] Session persists (no QR on restart)
- [ ] Can disconnect cleanly
- [ ] No memory leaks

## 🐛 Troubleshooting

### QR Code tidak muncul
```bash
# Remove old session
rm -rf .wwebjs_auth/
pnpm test:interactive
```

### Chrome tidak ditemukan
- Pastikan Chrome/Chromium terinstall
- Check di Task Manager apakah ada proses chrome

### Connection timeout
- Pastikan internet connection stable
- Restart WhatsApp di phone
- Coba scan QR lagi

### Error "WhatsApp client is not ready"
- Wait untuk "ready" event
- Check logs untuk error details
- Pastikan WhatsApp di phone active

## 📊 Expected Results

### Successful Connection
```
[INFO] WhatsApp client authenticated
[INFO] WhatsApp client is ready!
✅ WhatsApp connected successfully!
```

### Getting Chats
```
📋 Found 10 chats:

1. John Doe
   Type: Contact
   Unread: 2
   ID: 628123456789@c.us
   Last message: Hey, how are you?
```

### Sending Message
```
Enter phone number: 628123456789
Enter message: Test message from WhatsApp Gateway
✅ Message sent successfully!
```

## 🔧 Advanced Testing

### Test dengan Custom Phone Number
```typescript
// Edit test-interactive.ts
const phoneNumber = '628123456789'; // Your test number
await client.sendMessage(phoneNumber, 'Test message');
```

### Monitor All Messages
```typescript
// Add to test-standalone.ts
client.on('message', (msg) => {
  console.log(`Received: ${msg.body} from ${msg.from}`);
});
```

### Test Media Messages
```typescript
// Future enhancement
await client.sendMedia(phoneNumber, './test.jpg', 'Test image');
```

## 📝 Notes

- Session data disimpan di `.wwebjs_auth/`
- Setelah QR scan pertama, session akan persist
- Tidak perlu scan QR lagi untuk test berikutnya
- Untuk fresh start, hapus folder `.wwebjs_auth/`

## 🔄 Next Steps

Setelah WhatsApp Gateway berhasil:
1. Test dengan berbagai contacts
2. Verify message sending/receiving
3. Check session persistence
4. Integrate dengan AI Engine

---

**Ready to test?**
```bash
cd packages/whatsapp-gateway
pnpm test:interactive
```
