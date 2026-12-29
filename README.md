# Indizio 4

Quiz italiano per quattro giocatori e un conduttore. Ogni enigma ha quattro indizi, «Quando?», «Dove?», «Come?» e «Perché?». Le risposte si danno a voce. A ogni manche si qualifica una persona, finché restano tre qualificati e un eliminato.

## Giocare

- [Scarica il pacchetto Windows x64](https://github.com/Lerd333/Indizio4/releases/latest). Estrai lo ZIP e apri Indizio4.exe. Servono Windows con .NET Framework 4.8 e Microsoft Edge WebView2.
- Puoi anche aprire `sito/index.html` in un browser per giocare sullo stesso dispositivo.
- In **I miei enigmi** puoi scrivere nuovi indizi e assegnarli alle tre manche. I dati sono salvati localmente e separati tra browser e app.
- In **Prepara partita** puoi cambiare l'ordine degli enigmi. Nascondi la selezione prima di condividere lo schermo.

## Telefoni

Sul PC apri **Invita con QR**. Collega i telefoni al Wi-Fi dello stesso router del PC. Il portatile può usare il Wi-Fi o il cavo Ethernet. Non serve Internet. Ogni giocatore scansiona il codice e inserisce un nome. A partita avviata preme **Mi prenoto!** e risponde a voce. Il conduttore conferma il nome evidenziato oppure riapre le prenotazioni. Il ramo [online-beta](https://github.com/Lerd333/Indizio4/tree/online-beta) contiene una variante sperimentale per reti diverse. La versione stabile usa la rete locale per limitare i ritardi nelle prenotazioni.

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
