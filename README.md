![arqORdie](capa-arqordie-grande.gif)

# Arq OR die

<p align="center"><a href="README.pt-BR.md"><img src="https://img.shields.io/badge/Ler%20em-Portugu%C3%AAs-2ea44f?style=for-the-badge" alt="Ler em Português"></a></p>

<p align="center">
  <a href="https://gazzire.github.io/arqORdie/"><img src="https://img.shields.io/badge/%E2%96%B6%20OPEN%20ARQ%20OR%20DIE-07875a?style=for-the-badge" alt="Open Arq OR die" height="64"></a>
</p>

<p align="center"><strong>No sign-up, no password. &nbsp;|&nbsp; Sem cadastro, sem senha.</strong></p>

Large files, straight from device to device.

No cloud upload, no splitting into parts. You pick the file, share the code or show the QR, and it crosses directly to the other device.

The address at the top is the program's public page.

## How to use

1. The sender taps **Send a file**, chooses one or more files and creates the code.
2. The sender shares the code only with the receiver, or shows the QR on screen.
3. The receiver taps **Receive a file**, types the code or scans the QR with the camera.
4. The receiver checks name and size, and only then accepts.
5. The transfer runs straight between the devices, with progress, speed, pause, resume and cancel.
6. If the connection drops, both come back with the same code and the transfer resumes where it left off, without sending everything again.
7. At the end, integrity is checked. A file that does not check out is flagged and must not be used.

## Before you use it, the honest deal

- **No artificial size limit.** The real limit is storage and internet on both devices. A file of several GB will go, it just takes as long as the connection allows.
- **Both devices online at the same time.** There is no cloud in between: if the sender closes the app, the transfer stops and resumes where it left off when they return.
- **End-to-end encryption.** The file goes straight between the devices over the WebRTC connection. The server only introduces the two by code and never sees the content.
- **Code only for the receiver.** Anyone with the code can ask for the file. Share the code only with the right person, and check name and size before accepting.
- **A very closed network may not open the direct connection.** Without a relay server, some pairs of networks may not reach each other. Only the real test between two devices proves this.
- **Streaming save when the browser allows it.** When it does not, the file stays in memory until it finishes and the screen warns you: with a very large file, memory may run out.

## Architecture

Three separate layers, so one can be swapped without rebuilding the program:

1. **Static screen**, in Portuguese and English, English by default, choice saved on the device, large entry buttons, no sign-up and no password.
2. **Device introduction**, a swappable layer: the pairing code introduces the two and the QR is generated locally on the device, never by an outside service that receives the code.
3. **Transfer engine**, straight between the devices, in chunks with flow control, per-chunk checking, whole-file integrity summary, pause, cancel and resume from the confirmed point.

## Check the engine

`node teste.js`

## Status

Complete code built in real pieces:

- [x] Piece 1: presentation
- [x] Piece 2: home screen, send and receive
- [x] Piece 3: visual design, large entry buttons and Portuguese and English
- [x] Piece 4: send, choose files, create code and QR
- [x] Piece 5: receive, type the code or scan the QR, check and accept
- [x] Piece 6: direct transfer, progress, pause, cancel, resume and integrity
- [x] Piece 7: test on this device and this presentation in both languages

The program will only be announced as working after the real test between two devices, with a file actually crossing and integrity checked. That test is still pending.

## Made by

André Luiz Gazire Maia, GAZIRE.inc: gazire.com.br
