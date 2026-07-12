import { execa } from 'execa';
import sharp from 'sharp';
export async function probeMedia(path: string) { const { stdout } = await execa('ffprobe', ['-v','error','-print_format','json','-show_format','-show_streams', path]); return JSON.parse(stdout); }
export async function transcodeVideo(input: string, output: string, args: string[] = ['-c:v','libx264','-preset','veryfast','-c:a','aac']) { await execa('ffmpeg', ['-y','-i',input,...args,output]); return output; }
export async function joinVideos(inputs: string[], output: string) { if (inputs.length < 2) throw new Error('At least two inputs required'); const list = inputs.map(p=>`file '${p.replaceAll("'", "'\\''")}'`).join('\n'); const listPath = `${output}.txt`; await import('node:fs/promises').then(fs=>fs.writeFile(listPath, list)); await execa('ffmpeg',['-y','-f','concat','-safe','0','-i',listPath,'-c','copy',output]); return output; }
export async function imageMetadata(buffer: Buffer) { return sharp(buffer).metadata(); }
export async function resizeImage(buffer: Buffer, width?: number, height?: number) { return sharp(buffer).resize(width, height, { fit:'inside', withoutEnlargement:true }).toBuffer(); }
