using System;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
class Game : Form {
 static string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Indizio4","v1");
 static Stream Data(string id){return Assembly.GetExecutingAssembly().GetManifestResourceStream(id);}
 [STAThread] static void Main(){
 Directory.CreateDirectory(dir);
 foreach(var file in new[]{"Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll","WebView2Loader.dll"}){
 string path=Path.Combine(dir,file);
 if(!File.Exists(path))using(var stream=Data(file))using(var output=File.Create(path))stream.CopyTo(output);
 }
 AppDomain.CurrentDomain.AssemblyResolve+=(s,e)=>{string p=Path.Combine(dir,new AssemblyName(e.Name).Name+".dll");return File.Exists(p)?Assembly.LoadFrom(p):null;};
 System.Net.ServicePointManager.SecurityProtocol=System.Net.SecurityProtocolType.Tls12;
 Application.EnableVisualStyles();Application.Run(new Game());
 }
 public Game(){Text="Indizio 4";Width=1200;Height=830;StartPosition=FormStartPosition.CenterScreen;BackColor=System.Drawing.Color.FromArgb(16,12,41);Shown+=Init;}
 async void Init(object sender,EventArgs args){
 try{
 CoreWebView2Environment.SetLoaderDllFolderPath(dir);
 var view=new WebView2{Dock=DockStyle.Fill};Controls.Add(view);
 await view.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null,Path.Combine(dir,"profile")));
 view.CoreWebView2.Settings.AreDefaultContextMenusEnabled=false;
 Room room=null;
 FormClosed+=(a,b)=>{if(room!=null)room.Dispose();};
 view.CoreWebView2.NavigationStarting+=(s,e)=>{if(room!=null){room.Dispose();room=null;}};
 var prev=WindowState;
 view.CoreWebView2.WebMessageReceived+=async (s,e)=>{
 if(e.Source!="https://indizio4.example/index.html")return;
 var msg=e.TryGetWebMessageAsString();
 if(msg=="open"||msg=="online"){
  Room current=null;
  try{
   if(room!=null)room.Dispose();

   using(var reader=new StreamReader(Data("phone"))){
    current=new Room(reader.ReadToEnd(),raw=>BeginInvoke(new Action(()=>{
     if(room==current)view.CoreWebView2.PostWebMessageAsString("action:"+raw);
    })),msg=="online");
   }
   room=current;
   if(msg=="online"){
    await current.StartOnline(dir,()=>{
     if(!IsDisposed)BeginInvoke(new Action(()=>{
      if(room!=current)return;
      room.Dispose();room=null;
      view.CoreWebView2.PostWebMessageAsString("error:Connessione online terminata. Apri una nuova sala.");
     }));
    });
    if(IsDisposed||room!=current)return;
   }
   view.CoreWebView2.PostWebMessageAsString("room:"+room.Url);
  }catch(Exception err){if(IsDisposed||current!=null&&room!=current)return; if(room!=null)room.Dispose();room=null;view.CoreWebView2.PostWebMessageAsString("error:"+err.Message);}
  return;
 }
 if(msg=="stop"){if(room!=null)room.Dispose();room=null;return;}
 if(msg.StartsWith("state:")){if(room!=null)room.State=msg.Substring(6);return;}
 if(FormBorderStyle==FormBorderStyle.None){WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.Sizable;WindowState=prev;}
 else if(e.TryGetWebMessageAsString()=="full"){prev=WindowState;WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;WindowState=FormWindowState.Maximized;}
 };
 string site=Path.Combine(dir,"site");
 Directory.CreateDirectory(site);
 using(var r=Data("site"))using(var output=File.Create(Path.Combine(site,"index.html")))r.CopyTo(output);
 view.CoreWebView2.SetVirtualHostNameToFolderMapping("indizio4.example",site,CoreWebView2HostResourceAccessKind.Deny);
 view.CoreWebView2.Navigate("https://indizio4.example/index.html");
 }catch(Exception ex){MessageBox.Show("Avvio non riuscito. Verifica Microsoft Edge WebView2. "+ex.Message);Close();}
 }
}