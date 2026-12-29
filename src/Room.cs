using System;
using System.IO;
using System.IO.Compression;
using System.Threading.Tasks;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Linq;
using System.Collections.Generic;


sealed partial class Room : IDisposable {
 readonly TcpListener server;
 volatile string origin; readonly bool online; readonly string path,phone;
 readonly Action<string> send;
 readonly SemaphoreSlim capacity=new SemaphoreSlim(24);
 volatile bool closed;
 public volatile string State="{}";
 public string Url {get{return origin+path;}}
 static bool Local(IPAddress ip){
  byte[] a=ip.GetAddressBytes();
  return a.Length==4&&(a[0]==10||a[0]==192&&a[1]==168||a[0]==172&&a[1]>=16&&a[1]<=31);
 }
 public Room(string page,Action<string> notify,bool internet){
  online=internet;
  var ips=NetworkInterface.GetAllNetworkInterfaces().Where(n=>n.OperationalStatus==OperationalStatus.Up)
    .Select(n=>n.GetIPProperties()).Where(p=>p.GatewayAddresses.Any(g=>g.Address.AddressFamily==AddressFamily.InterNetwork))
    .SelectMany(p=>p.UnicastAddresses).Select(a=>a.Address).Where(Local);
  var ip=online?IPAddress.Loopback:ips.FirstOrDefault();
  if(ip==null)throw new IOException("Collega il PC a una rete locale con router e riprova.");
  phone=page;send=notify;
  server=new TcpListener(ip,0);
  server.Start(32);
  origin=online?null:"http://"+server.LocalEndpoint;
  path="/"+Guid.NewGuid().ToString("N")+"/";
  var thread=new Thread(Listen){IsBackground=true};thread.Start();
 }
 void Listen(){
  while(!closed)try{
   var client=server.AcceptTcpClient();
   if(!capacity.Wait(0)){client.Close();continue;}
   ThreadPool.QueueUserWorkItem(Serve,client);
  }catch(Exception){break;}
 }
 async void Serve(object item){
  try{using(var c=(TcpClient)item){
   c.ReceiveTimeout=3000;c.SendTimeout=3000;
   var addr=((IPEndPoint)c.Client.RemoteEndPoint).Address;
   if(closed||origin==null||(online?!IPAddress.IsLoopback(addr):!Local(addr)))return;
   var stream=c.GetStream();
   var buf=new byte[12288];int n=0,end=-1;
   while(n<buf.Length){
    int read=stream.Read(buf,n,buf.Length-n);if(read<1)return;
    n+=read;end=Encoding.ASCII.GetString(buf,0,n).IndexOf("\r\n\r\n",StringComparison.Ordinal);
    if(end>=0)break;
   }
   if(end<0)return;
   var lines=Encoding.ASCII.GetString(buf,0,end).Split(new[]{"\r\n"},StringSplitOptions.None);
   var headers=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
   foreach(string line in lines.Skip(1)){int k=line.IndexOf(':');if(k>0)headers[line.Substring(0,k)]=line.Substring(k+1).Trim();}
   string data="{}",type="application/json",status="404 Not Found";
   if((online?"https://":"http://")+headers["Host"]==origin && !closed){
    if(lines[0]=="GET "+path+" HTTP/1.1"){data=phone;type="text/html";status="200 OK";}
    else if(lines[0]=="GET "+path+"state HTTP/1.1"){
     string prior;
     if(online&&headers.TryGetValue("X-Revision",out prior)){
      for(int wait=0;wait<140&&!closed&&State.StartsWith("{\"revision\":"+prior+",",StringComparison.Ordinal);wait++)await Task.Delay(75);
     }
     if(closed)return;
     data=State;status="200 OK";
    }
    else if(lines[0]=="POST "+path+"action HTTP/1.1"&&headers["Origin"]==origin&&headers["Content-Type"]=="application/json"){
     int len=int.Parse(headers["Content-Length"]);if(len<1||len>512)return;
     int start=end+4;
     if(start+len>buf.Length)return;
     while(n<start+len){int read=stream.Read(buf,n,start+len-n);if(read<1)return;n+=read;}
     if(!closed)send(Encoding.UTF8.GetString(buf,start,len));
     status="200 OK";
    }
   }
   var bytes=Encoding.UTF8.GetBytes(data);
   string encoding="";
   if(bytes.Length>900&&headers.ContainsKey("Accept-Encoding")&&headers["Accept-Encoding"].Contains("gzip")){
    using(var buffer=new MemoryStream()){
     using(var encoder=new GZipStream(buffer,CompressionMode.Compress,true))encoder.Write(bytes,0,bytes.Length);
     bytes=buffer.ToArray();encoding="\r\nContent-Encoding: gzip";
    }
   }
   var head=Encoding.ASCII.GetBytes("HTTP/1.1 "+status+encoding+"\r\nContent-Type: "+type+"; charset=utf-8\r\nContent-Length: "+bytes.Length+"\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nReferrer-Policy: no-referrer\r\nConnection: close\r\n\r\n");
   stream.Write(head,0,head.Length);stream.Write(bytes,0,bytes.Length);
  }}catch(Exception){}finally{capacity.Release();}
 }
 public void Dispose(){closed=true;Disconnect();server.Stop();}
}