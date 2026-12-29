using System;
using System.IO;
using System.Diagnostics;
using System.Text.RegularExpressions;
using System.Threading;
using System.Net;
using System.Threading.Tasks;

sealed partial class Room {
 Process tunnel;
 readonly object gate=new object();
 volatile string endpoint;
 void Log(object sender,DataReceivedEventArgs e){
  if(e.Data==null)return;

  var match=Regex.Match(e.Data,@"https://[a-z0-9-]+\.(?:app\.)?lhr\.life\b");
  if(match.Success && e.Data.Contains("tunneled with tls termination"))endpoint=match.Value;
 }
 public Task StartOnline(string dir,Action lost){
  return Task.Run(()=>{
   var exe=Path.Combine(Environment.SystemDirectory,"OpenSSH","ssh.exe");
   if(!File.Exists(exe))throw new IOException("Per la sala online installa Client OpenSSH nelle funzionalità facoltative di Windows.");
   File.WriteAllText(Path.Combine(dir,"lhr_hosts"),"localhost.run ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAILVqOuSMnyeGDVO1lG6EaG5In/dXABCchhmHKkuRU2s9"+Environment.NewLine,System.Text.Encoding.ASCII);
   var p=new Process();
   p.StartInfo=new ProcessStartInfo(exe,"-F none -T -o BatchMode=yes -o ConnectTimeout=10 -o ExitOnForwardFailure=yes -o ServerAliveInterval=20 -o ServerAliveCountMax=3 -o IdentitiesOnly=yes -o IdentityFile=none -o IdentityAgent=none -o HostKeyAlgorithms=ssh-ed25519 -o StrictHostKeyChecking=yes -o UserKnownHostsFile=lhr_hosts -o GlobalKnownHostsFile=none -R 80:"+server.LocalEndpoint+" nokey@localhost.run"){
    UseShellExecute=false,CreateNoWindow=true,RedirectStandardError=true,RedirectStandardOutput=true,WorkingDirectory=dir};
   p.OutputDataReceived+=Log;p.ErrorDataReceived+=Log;
   lock(gate){
    if(closed)return;
    p.Start();tunnel=p;Track(p);
    p.BeginErrorReadLine();p.BeginOutputReadLine();
   }
   for(int i=0;i<220&&!closed;i++){
    if(p.HasExited)break;
    if(endpoint!=null){
     origin=endpoint;
     for(int tries=0;!closed;tries++){
      if(tries>=6||p.HasExited)throw new IOException("Indirizzo online non raggiungibile. Verifica la connessione o scegli la rete locale.");
      for(int j=0;j<(tries==0?5:10)&&!closed;j++)Thread.Sleep(200);
      if(closed)return;
      try{
       var probe=(HttpWebRequest)WebRequest.Create(Url+"state");
       probe.Timeout=4000;probe.ReadWriteTimeout=4000;probe.AllowAutoRedirect=false;
       using(var r=(HttpWebResponse)probe.GetResponse())
       using(var body=new StreamReader(r.GetResponseStream())){
        if(r.StatusCode==HttpStatusCode.OK&&body.ReadToEnd()=="{}")break;
       }
      }catch(WebException e){if(e.Response!=null)e.Response.Dispose();}
     }
     if(closed)return;
     p.Exited+=(o,e)=>{if(!closed)lost();};
     p.EnableRaisingEvents=true;
     return;
    }
    Thread.Sleep(200);
   }
   if(!closed)throw new IOException("Connessione a localhost.run non riuscita. Riprova o scegli la rete locale.");
  });
 }
 void Disconnect(){
  lock(gate){
   if(tunnel==null)return;
   try{if(!tunnel.HasExited)tunnel.Kill();}catch(InvalidOperationException){}
   tunnel.Dispose();tunnel=null;
   if(job!=IntPtr.Zero){CloseHandle(job);job=IntPtr.Zero;}
  }
 }
}


