# Indizio 4 ? Locale 1.2.0

Quiz italiano per quattro giocatori e un conduttore. Ogni enigma ha quattro indizi, «Quando?», «Dove?», «Come?» e «Perché?». Le risposte si danno a voce. A ogni manche si qualifica una persona, finché restano tre qualificati e un eliminato.

## Giocare

- [Scarica il pacchetto Windows x64](https://github.com/Lerd333/Indizio4/releases/latest). Estrai lo ZIP e apri Indizio4.exe. Servono Windows con .NET Framework 4.8 e Microsoft Edge WebView2.
- Puoi anche aprire `sito/index.html` in un browser per giocare sullo stesso dispositivo.
- In **I miei enigmi** puoi scrivere nuovi indizi e assegnarli alle tre manche. I dati sono salvati localmente e separati tra browser e app.
- In **Prepara partita** puoi cambiare l'ordine degli enigmi. Nascondi la selezione prima di condividere lo schermo.

## Spostare gli enigmi su un altro computer

In **I miei enigmi** scegli **Salva ed esporta**. Trasferisci il file JSON sul secondo PC, apri **I miei enigmi ? Importa file** e controlla le tre manche prima di confermare. Il file contiene tutte le soluzioni e i quattro indizi di ogni enigma personale, anche quelli esclusi dalla partita. Le manche di serie restano casuali. Tieni il file lontano dagli occhi dei concorrenti.

## Telefoni

Sul PC apri **Invita con QR**. Collega i telefoni al Wi-Fi dello stesso router del PC. Il portatile può usare il Wi-Fi o il cavo Ethernet. Non serve Internet. Ogni giocatore scansiona il codice e inserisce un nome. A partita avviata preme **Mi prenoto!** e risponde a voce. Il conduttore conferma il nome evidenziato oppure riapre le prenotazioni. In questa versione gli aggiornamenti arrivano ai telefoni appena cambia lo stato della partita.

## Sviluppo

Usa Node.js 22, PowerShell e Windows x64. Dalla radice del progetto esegui

```powershell
cd src
npm ci
node build.js
.\build.ps1
```

La build integra gli asset web nell'eseguibile. Gli enigmi di serie sono in `src/quiz.js`. Per i test nel browser installa Edge ed esegui `node test.js` e `node check-order.js`. Il test locale con quattro client usa `.\test-lan.ps1` dopo la compilazione con `.\build.ps1`.

## Componenti

Le licenze dei font sono in `sito/Licenze.txt`. WebView2 è distribuito con i file di licenza e le note di Microsoft. Per i QR si usa [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) di Kazuhiko Arase, licenza MIT.
