import subprocess,json
lines=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {lines,names} from './app/engine.mjs';console.log(JSON.stringify([...lines,...names.map((n,i)=>[i,n+'. Manufacturing voice test.'])]))"]))
files={}
for n,(i,t) in enumerate(lines):
 file=f'audio/{n}.mp3'
 voice=['rms','slt','awb','kal16','kal','slt'][i]
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','lavfi','-i',f"flite=text='{t}':voice={voice}",'-af','atempo='+['1.08','1','1.04','1','1.05','1.16'][i],'-b:a','64k','app/'+file],check=True)
 files[t]=file
open('app/film-clips.mjs','w').write('export default '+json.dumps(files,indent=2))
