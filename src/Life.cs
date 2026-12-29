using System;
using System.Runtime.InteropServices;
using System.Diagnostics;
sealed partial class Room {
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode)]
 static extern IntPtr CreateJobObject(IntPtr attr,string name);
 [DllImport("kernel32.dll")]
 static extern bool SetInformationJobObject(IntPtr handle,int info,IntPtr data,uint size);
 [DllImport("kernel32.dll")]
 static extern bool AssignProcessToJobObject(IntPtr job,IntPtr process);
 [DllImport("kernel32.dll")]
 static extern bool CloseHandle(IntPtr handle);
 IntPtr job;
 void Track(Process process){
  job=CreateJobObject(IntPtr.Zero,null);
  if(job==IntPtr.Zero)throw new InvalidOperationException("Impossibile inizializzare la sala.");
  // JOBOBJECT_EXTENDED_LIMIT_INFORMATION, Windows x64, KILL_ON_JOB_CLOSE
  var buffer=new byte[144];
  BitConverter.GetBytes(0x2000).CopyTo(buffer,16);
  var pin=GCHandle.Alloc(buffer,GCHandleType.Pinned);
  try{
   if(!SetInformationJobObject(job,9,pin.AddrOfPinnedObject(),(uint)buffer.Length)||!AssignProcessToJobObject(job,process.Handle))throw new InvalidOperationException("Impossibile gestire la chiusura del collegamento online.");
  }finally{pin.Free();}
 }
}