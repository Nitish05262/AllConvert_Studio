const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const U={
length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254,nmi:1852},
weight:{kg:1,g:.001,mg:.000001,tonne:1000,lb:.45359237,oz:.028349523125,st:6.35029318},
area:{'m²':1,'km²':1e6,'cm²':.0001,'ft²':.09290304,'in²':.00064516,acre:4046.8564224,hectare:10000},
volume:{L:1,mL:.001,'m³':1000,'cm³':.001,gal:3.785411784,qt:.946352946,pt:.473176473,cup:.2365882365},
speed:{'m/s':1,'km/h':1/3.6,mph:.44704,knot:.514444,ftps:.3048},
time:{s:1,min:60,h:3600,day:86400,week:604800,month:2629800,year:31557600},
data:{bit:.125,B:1,KB:1e3,MB:1e6,GB:1e9,TB:1e12,KiB:1024,MiB:1048576,GiB:1073741824,TiB:1099511627776},
pressure:{Pa:1,kPa:1000,MPa:1e6,bar:1e5,atm:101325,psi:6894.757293,torr:133.322368},
energy:{J:1,kJ:1000,cal:4.184,kcal:4184,Wh:3600,kWh:3600000,eV:1.602176634e-19},
power:{W:1,kW:1000,MW:1e6,hp:745.699872,PS:735.49875},angle:{deg:1,rad:180/Math.PI,grad:.9,turn:360}};
const names={length:'Distance & Length',weight:'Weight & Mass',temperature:'Temperature',area:'Area',volume:'Volume',speed:'Speed',time:'Time',data:'Digital Storage',pressure:'Pressure',energy:'Energy',power:'Power',angle:'Angle',currency:'Currency Converter',image:'Image Converter',imgpdf:'Images to PDF',pdfimg:'PDF to Images',ocr:'Image OCR',pdfocr:'Scanned PDF OCR',wordpdf:'Word to PDF'};
const opts=o=>Object.keys(o).map(k=>`<option value="${k}">${k}</option>`).join('');
const libraryPromises={};
let currentTool='';
function loadLibrary(name,src){
 if(window[name])return Promise.resolve(window[name]);
 if(!libraryPromises[name])libraryPromises[name]=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src=src;
  script.onload=()=>window[name]?resolve(window[name]):reject(new Error(name+' did not load'));
  script.onerror=()=>reject(new Error('Could not load '+name+' from its CDN'));
  document.head.appendChild(script);
 });
 return libraryPromises[name];
}
function readHistory(){
 try{
  const entries=JSON.parse(localStorage.getItem('allconvert-history')||'[]');
  return Array.isArray(entries)?entries.filter(entry=>entry&&typeof entry.filename==='string'&&typeof entry.converter==='string'&&typeof entry.date==='string').slice(0,8):[];
 }catch(error){console.warn('Download history could not be read',error);return[]}
}
function renderHistory(){
 const list=$('#history-list'),entries=readHistory();list.replaceChildren();
 if(!entries.length){const empty=document.createElement('p');empty.className='history-empty';empty.textContent='Your converted files will appear here.';list.append(empty);return}
 entries.forEach(entry=>{
  const row=document.createElement('div');row.className='history-row';
  const icon=document.createElement('span');icon.className='history-icon';icon.textContent='↗';icon.setAttribute('aria-hidden','true');
  const details=document.createElement('span');details.className='history-details';
  const filename=document.createElement('b');filename.textContent=entry.filename;
  const converter=document.createElement('small');converter.textContent=entry.converter;
  details.append(filename,converter);
  const date=document.createElement('time');date.className='history-date';date.dateTime=entry.date;date.textContent=new Date(entry.date).toLocaleString();
  const status=document.createElement('span');status.className='history-status';status.textContent='Downloaded';
  row.append(icon,details,date,status);list.append(row);
 });
}
function recordDownload(filename,converter=names[currentTool]||'File conversion'){
 const entries=readHistory();entries.unshift({filename,converter,date:new Date().toISOString()});
 try{localStorage.setItem('allconvert-history',JSON.stringify(entries.slice(0,8)));renderHistory()}
 catch(error){console.warn('Download completed, but history could not be saved',error);$('#history-list').textContent='Download completed, but browser storage is unavailable for download history.'}
}
function updateProgress(status,message,value=null){
 status.textContent=message;
 let track=status.nextElementSibling;
 if(!track||!track.classList.contains('progress-track')){
  track=document.createElement('div');track.className='progress-track';
  const fill=document.createElement('span');fill.className='progress-fill';track.append(fill);
  status.insertAdjacentElement('afterend',track);
 }
 track.hidden=!Number.isFinite(value);
 track.setAttribute('role','progressbar');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');
 if(Number.isFinite(value)){track.setAttribute('aria-valuenow',String(value));track.firstElementChild.style.width=Math.max(0,Math.min(100,value))+'%'}
}
function resetProgress(status){
 const track=status.nextElementSibling;if(track?.classList.contains('progress-track'))track.remove();
}
function wireFileInput(input){
 const zone=input.closest('.field'),hint=document.createElement('span');zone.classList.add('dropzone');hint.className='drop-hint';hint.textContent='or drag and drop files here';zone.append(hint);
 const accept=input.accept.split(',').map(value=>value.trim().toLowerCase()).filter(Boolean);
 const allowed=file=>!accept.length||accept.some(type=>type.startsWith('.')?file.name.toLowerCase().endsWith(type):type.endsWith('/*')?file.type.startsWith(type.slice(0,-1)):file.type===type);
 const setFiles=files=>{
  const incoming=[...files].filter(allowed),valid=input.multiple?incoming:incoming.slice(0,1),status=$('#status');
  if(!valid.length){if(status)status.textContent='Choose a supported file type.';return}
  const transfer=new DataTransfer();valid.forEach(file=>transfer.items.add(file));input.files=transfer.files;
  input.dispatchEvent(new Event('change',{bubbles:true}));
 };
 ['dragenter','dragover'].forEach(type=>zone.addEventListener(type,event=>{event.preventDefault();zone.classList.add('drag-over')}));
 ['dragleave','drop'].forEach(type=>zone.addEventListener(type,event=>{event.preventDefault();zone.classList.remove('drag-over')}));
 zone.addEventListener('drop',event=>setFiles(event.dataTransfer.files));
 input.addEventListener('change',()=>{const status=$('#status');if(status)resetProgress(status)});
}
function open(id){currentTool=id;$('#panel').classList.add('show');$('#title').textContent=names[id];let b=$('#body');b.innerHTML='';
if(U[id]){b.innerHTML=`<div class="form"><div class="field"><label>VALUE</label><input id="v" type="number" value="1" step="any"></div><div class="field"><label>FROM</label><select id="f">${opts(U[id])}</select></div><div class="field"><label>TO</label><select id="t">${opts(U[id])}</select></div><div class="field"><label>RESULT</label><div class="result" id="r"></div></div></div><button class="primary" id="copy">Copy result</button><button class="secondary" id="swap">⇄ Swap</button>`;$('#t').selectedIndex=1;let calc=()=>$('#r').textContent=(+$('#v').value*U[id][$('#f').value]/U[id][$('#t').value]).toPrecision(10)+' '+$('#t').value;['v','f','t'].forEach(x=>$('#'+x).oninput=calc);$('#swap').onclick=()=>{let x=$('#f').value;$('#f').value=$('#t').value;$('#t').value=x;calc()};$('#copy').onclick=()=>navigator.clipboard.writeText($('#r').textContent);calc();}
else if(id==='temperature'){b.innerHTML=`<div class="form"><div class="field"><label>VALUE</label><input id="v" type="number" value="25"></div><div class="field"><label>FROM</label><select id="f"><option>C</option><option>F</option><option>K</option></select></div><div class="field"><label>TO</label><select id="t"><option>F</option><option>C</option><option>K</option></select></div><div class="field"><label>RESULT</label><div id="r" class="result"></div></div></div><button class="primary" id="copy">Copy result</button>`;let calc=()=>{let x=+$('#v').value,a=$('#f').value,z=$('#t').value,c=a==='C'?x:a==='F'?(x-32)*5/9:x-273.15,y=z==='C'?c:z==='F'?c*9/5+32:c+273.15;$('#r').textContent=y.toFixed(6)+' °'+z};['v','f','t'].forEach(x=>$('#'+x).oninput=calc);$('#copy').onclick=()=>navigator.clipboard.writeText($('#r').textContent);calc();}
else if(id==='currency'){
const currencies={
AED:'United Arab Emirates Dirham',ARS:'Argentine Peso',AUD:'Australian Dollar',BDT:'Bangladeshi Taka',BRL:'Brazilian Real',CAD:'Canadian Dollar',CHF:'Swiss Franc',CNY:'Chinese Yuan',CZK:'Czech Koruna',DKK:'Danish Krone',EGP:'Egyptian Pound',EUR:'Euro',GBP:'British Pound',HKD:'Hong Kong Dollar',HUF:'Hungarian Forint',IDR:'Indonesian Rupiah',ILS:'Israeli New Shekel',INR:'Indian Rupee',JPY:'Japanese Yen',KES:'Kenyan Shilling',KRW:'South Korean Won',KWD:'Kuwaiti Dinar',MYR:'Malaysian Ringgit',MXN:'Mexican Peso',NOK:'Norwegian Krone',NZD:'New Zealand Dollar',PHP:'Philippine Peso',PKR:'Pakistani Rupee',PLN:'Polish Zloty',RUB:'Russian Ruble',SAR:'Saudi Riyal',SEK:'Swedish Krona',SGD:'Singapore Dollar',THB:'Thai Baht',TRY:'Turkish Lira',TWD:'New Taiwan Dollar',UAH:'Ukrainian Hryvnia',USD:'US Dollar',VND:'Vietnamese Dong',ZAR:'South African Rand'
};
const fallbackUsd={AED:3.6725,ARS:1020, AUD:1.53,BDT:121.5,BRL:6.08,CAD:1.44,CHF:.89,CNY:7.25,CZK:23.7,DKK:7.05,EGP:50.5,EUR:.95,GBP:.79,HKD:7.78,HUF:392,IDR:16150,ILS:3.62,INR:84.5,JPY:153.5,KES:129,KRW:1405,KWD:.308,MYR:4.46,MXN:20.2,NOK:11.1,NZD:1.68,PHP:58.5,PKR:278,PLN:4.03,RUB:98.5,SAR:3.75,SEK:10.95,SGD:1.34,THB:34.5,TRY:35.1,TWD:32.5,UAH:41.5,USD:1,VND:25450,ZAR:18.2};
const currencyOptions=Object.keys(currencies).map(code=>`<option value="${code}">${code} - ${currencies[code]}</option>`).join('');
b.innerHTML=`<p class="note">Live indicative rates from a public exchange-rate service. Internet required; bank and payment-provider rates may differ.</p><div class="form"><div class="field"><label>AMOUNT</label><input id="v" type="number" value="1" min="0" step="any"></div><div class="field"><label>FROM CURRENCY</label><select id="f">${currencyOptions}</select></div><div class="field"><label>TO CURRENCY</label><select id="t">${currencyOptions}</select></div><div class="field"><label>CONVERTED AMOUNT</label><div class="result" id="r">Fetching live rate…</div></div></div><button class="primary" id="go">Convert</button><button class="secondary" id="swap">⇄ Swap currencies</button><button class="secondary" id="copy">Copy result</button><p class="note" id="status"></p>`;
$('#f').value='USD';$('#t').value='INR';
let currencyTimer, currencyRequest=0;
const formatCurrency=(amount,code)=>{
try{return new Intl.NumberFormat(undefined,{style:'currency',currency:code,maximumFractionDigits:code==='JPY'||code==='KRW'?0:4}).format(amount)}
catch{return amount.toLocaleString(undefined,{maximumFractionDigits:4})+' '+code}
};
const convert=async()=>{
const request=++currencyRequest;
const from=$('#f').value, to=$('#t').value, amount=Number($('#v').value);
if(!Number.isFinite(amount)){ $('#r').textContent='Enter a valid amount';$('#status').textContent='';return}
$('#status').textContent='Fetching latest rate…';
try{
const response=await fetch('https://open.er-api.com/v6/latest/'+encodeURIComponent(from));
if(!response.ok)throw new Error('Rate request failed');
const data=await response.json();
if(request!==currencyRequest)return;
if(!data.rates||typeof data.rates[to]!=='number')throw new Error('Currency unavailable');
const rate=data.rates[to], result=amount*rate;
$('#r').textContent=formatCurrency(result,to);
const updated=data.time_last_update_utc?new Date(data.time_last_update_utc).toLocaleString(): 'recently';
$('#status').textContent='1 '+from+' = '+rate.toLocaleString(undefined,{maximumFractionDigits:6})+' '+to+' • Updated '+updated;
}catch(error){
if(request===currencyRequest){
if(fallbackUsd[from]&&fallbackUsd[to]){
const rate=fallbackUsd[to]/fallbackUsd[from], result=amount*rate;
$('#r').textContent=formatCurrency(result,to);
$('#status').textContent='1 '+from+' ≈ '+rate.toLocaleString(undefined,{maximumFractionDigits:6})+' '+to+' • Offline estimate (live rate unavailable)';
}else{$('#r').textContent='Rate unavailable';$('#status').textContent='Check your internet connection or try another currency.'}
}
}
};
const queueConvert=()=>{clearTimeout(currencyTimer);currencyTimer=setTimeout(convert,350)};
$('#v').oninput=queueConvert;
['f','t'].forEach(id=>{$('#'+id).onchange=convert});
$('#swap').onclick=()=>{const from=$('#f').value;$('#f').value=$('#t').value;$('#t').value=from;convert()};
$('#go').onclick=convert;
$('#copy').onclick=()=>navigator.clipboard.writeText($('#r').textContent);
convert();
}
else if(id==='image'){
 b.innerHTML=`<div class="field"><label>CHOOSE IMAGE</label><input id="file" type="file" accept="image/*"></div><div class="form" style="margin-top:12px"><div class="field"><label>OUTPUT</label><select id="fmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></div><div class="field"><label>QUALITY</label><input id="q" type="range" min=".2" max="1" step=".05" value=".85"></div><div class="field"><label>MAX WIDTH PX (0 = original)</label><input id="w" type="number" value="0"></div></div><div id="status" class="result">Choose an image.</div><button class="primary" id="go">Convert & download</button>`;
 let im;
 $('#file').onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  im=new Image;const imageUrl=URL.createObjectURL(file);
  im.onload=()=>{URL.revokeObjectURL(imageUrl);$('#status').textContent=`Loaded ${file.name}: ${im.width} × ${im.height}px`};
  im.onerror=()=>{URL.revokeObjectURL(imageUrl);$('#status').textContent='This image could not be opened.'};
  im.src=imageUrl;
 };
 $('#go').onclick=async()=>{
  if(!im)return alert('Choose an image');
  const button=$('#go'),status=$('#status'),format=$('#fmt').value,extension=format==='image/jpeg'?'jpg':format==='image/png'?'png':'webp';
  button.disabled=true;updateProgress(status,'Preparing image…',20);
  try{
   const maxWidth=Number($('#w').value),width=maxWidth>0?Math.min(maxWidth,im.width):im.width,height=Math.round(im.height*width/im.width),canvas=document.createElement('canvas');
   canvas.width=width;canvas.height=height;const context=canvas.getContext('2d');
   if(format==='image/jpeg'){context.fillStyle='#fff';context.fillRect(0,0,width,height)}
   context.drawImage(im,0,0,width,height);updateProgress(status,'Encoding image…',65);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,format,+$('#q').value));
   if(!blob)throw new Error('The image could not be encoded');
   const filename=($('#file').files[0].name.replace(/\.[^.]+$/,'')||'converted')+'.'+extension;
   save(blob,filename);updateProgress(status,'Image converted and downloaded.',100);
  }catch(error){updateProgress(status,'Image conversion failed: '+error.message)}
  finally{button.disabled=false}
 };
}
else if(id==='imgpdf'){
 b.innerHTML=`<div class="field"><label>CHOOSE IMAGES</label><input id="files" type="file" accept="image/*" multiple></div><div class="field" style="margin-top:12px"><label>PAGE SIZE</label><select id="size"><option value="a4">A4</option><option value="letter">Letter</option></select></div><div class="result" id="status">Select images to combine.</div><button class="primary" id="go">Create PDF</button>`;
 $('#files').onchange=()=>$('#status').textContent=$('#files').files.length+' image(s) selected';
 $('#go').onclick=async()=>{
  const files=[...$('#files').files];if(!files.length)return alert('Select images');
  const button=$('#go'),status=$('#status');button.disabled=true;let doc;
  try{
   if(!window.jspdf?.jsPDF)throw new Error('PDF library is unavailable. Check your internet connection and reload.');
   const {jsPDF}=window.jspdf;
   for(let index=0;index<files.length;index++){
    updateProgress(status,`Preparing image ${index+1} of ${files.length}…`,Math.round(index/files.length*90));
    const data=await readData(files[index]),image=await loadImage(data),orientation=image.width>image.height?'l':'p';
    if(!doc)doc=new jsPDF({orientation,unit:'mm',format:$('#size').value});
    else doc.addPage($('#size').value,orientation);
    const pageWidth=doc.internal.pageSize.getWidth(),pageHeight=doc.internal.pageSize.getHeight(),scale=Math.min(pageWidth/image.width,pageHeight/image.height),width=image.width*scale,height=image.height*scale;
    const format=files[index].type==='image/png'?'PNG':files[index].type==='image/webp'?'WEBP':'JPEG';
    doc.addImage(data,format,(pageWidth-width)/2,(pageHeight-height)/2,width,height);
   }
   doc.save('images-to-pdf.pdf');recordDownload('images-to-pdf.pdf');
   updateProgress(status,`Created a PDF with ${files.length} image(s).`,100);
  }catch(error){updateProgress(status,'PDF creation failed: '+error.message)}
  finally{button.disabled=false}
 };
}
else if(id==='pdfimg'){
 b.innerHTML=`<div class="field"><label>CHOOSE PDF</label><input id="file" type="file" accept=".pdf,application/pdf"></div><div class="field" style="margin-top:12px"><label>IMAGE QUALITY</label><select id="scale"><option value="1">Standard</option><option value="1.5">High</option><option value="2">Very high</option></select></div><div class="result" id="status">Choose PDF then convert pages to PNG.</div><button class="primary" id="go">Convert pages</button><p class="note">PDF.js loads from a CDN; internet is required.</p>`;
 $('#file').onchange=()=>$('#status').textContent=$('#file').files[0]?`Selected ${$('#file').files[0].name}`:'Choose PDF then convert pages to PNG.';
 $('#go').onclick=async()=>{
  const file=$('#file').files[0];if(!file)return alert('Choose PDF');
  const button=$('#go'),status=$('#status');button.disabled=true;
  try{
   if(!window.pdfjsLib)throw new Error('PDF.js is unavailable. Check your internet connection and reload.');
   pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
   const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
   for(let pageNumber=1;pageNumber<=pdf.numPages;pageNumber++){
    updateProgress(status,`Converting page ${pageNumber} of ${pdf.numPages}…`,Math.round((pageNumber-1)/pdf.numPages*90));
    const page=await pdf.getPage(pageNumber),viewport=page.getViewport({scale:+$('#scale').value}),canvas=document.createElement('canvas');
    canvas.width=viewport.width;canvas.height=viewport.height;
    await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob)throw new Error(`Page ${pageNumber} could not be exported`);
    save(blob,file.name.replace(/\.pdf$/i,'')+`-page-${pageNumber}.png`);canvas.width=0;canvas.height=0;
   }
   updateProgress(status,`${pdf.numPages} page(s) exported as PNG.`,100);
  }catch(error){updateProgress(status,'PDF conversion failed: '+error.message)}
  finally{button.disabled=false}
 };
}
else if(id==='ocr'){
 b.innerHTML=`<div class="field"><label>CHOOSE IMAGE</label><input id="file" type="file" accept="image/*"></div><div class="result" id="status">Choose an image to recognize its text.</div><button class="primary" id="go">Recognize text</button><button class="secondary" id="copy" disabled>Copy text</button><button class="secondary" id="download-text" disabled>Download text</button><p class="note">English OCR engine loads on demand from a CDN. Your image is processed in this browser.</p>`;
 $('#file').onchange=()=>{const file=$('#file').files[0];$('#status').textContent=file?`Selected ${file.name}`:'Choose an image to recognize its text.';$('#copy').disabled=true;$('#download-text').disabled=true};
 $('#go').onclick=async()=>{
  const file=$('#file').files[0];if(!file)return alert('Choose an image');
  const button=$('#go'),status=$('#status');button.disabled=true;updateProgress(status,'Loading OCR engine…',10);
  try{
   const Tesseract=await loadLibrary('Tesseract','https://cdn.jsdelivr.net/npm/tesseract.js@4.1.1/dist/tesseract.min.js');
   updateProgress(status,'Recognizing text…',25);
   const result=await Tesseract.recognize(file,'eng',{logger:message=>{
    if(message.status==='recognizing text'&&Number.isFinite(message.progress))updateProgress(status,'Recognizing text…',25+message.progress*70);
   }});
   const text=result.data.text.trim();
   status.textContent=text||'No text was found in this image.';
   updateProgress(status,status.textContent,100);
   $('#copy').disabled=!text;$('#download-text').disabled=!text;
   $('#download-text').onclick=()=>save(new Blob([text],{type:'text/plain;charset=utf-8'}),file.name.replace(/\.[^.]+$/,'')+'-ocr.txt');
  }catch(error){updateProgress(status,'OCR failed: '+error.message)}
  finally{button.disabled=false}
 };
 $('#copy').onclick=()=>navigator.clipboard.writeText($('#status').textContent);
}
else if(id==='pdfocr'){
 b.innerHTML=`<div class="field"><label>CHOOSE SCANNED PDF</label><input id="file" type="file" accept=".pdf,application/pdf"></div><div class="field" style="margin-top:12px"><label>RENDER QUALITY</label><select id="scale"><option value="1.5">Standard</option><option value="2">High</option></select></div><div class="result" id="status">Choose a scanned PDF to recognize its pages.</div><button class="primary" id="go">Recognize PDF text</button><p class="note">OCR runs page by page in your browser. The PDF.js and English OCR engines load on demand from CDNs.</p>`;
 $('#file').onchange=()=>$('#status').textContent=$('#file').files[0]?`Selected ${$('#file').files[0].name}`:'Choose a scanned PDF to recognize its pages.';
 $('#go').onclick=async()=>{
  const file=$('#file').files[0];if(!file)return alert('Choose a PDF');
  const button=$('#go'),status=$('#status');button.disabled=true;updateProgress(status,'Loading PDF and OCR engines…',5);
  try{
   await loadLibrary('Tesseract','https://cdn.jsdelivr.net/npm/tesseract.js@4.1.1/dist/tesseract.min.js');
   if(!window.pdfjsLib)throw new Error('PDF.js is unavailable. Check your internet connection and reload.');
   pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
   const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
   let text='';
   for(let pageNumber=1;pageNumber<=pdf.numPages;pageNumber++){
    updateProgress(status,`Recognizing page ${pageNumber} of ${pdf.numPages}…`,Math.round((pageNumber-1)/pdf.numPages*90));
    const page=await pdf.getPage(pageNumber),viewport=page.getViewport({scale:+$('#scale').value}),canvas=document.createElement('canvas');
    canvas.width=viewport.width;canvas.height=viewport.height;
    await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
    const result=await window.Tesseract.recognize(canvas,'eng',{logger:message=>{
     if(message.status==='recognizing text'&&Number.isFinite(message.progress))updateProgress(status,`Recognizing page ${pageNumber} of ${pdf.numPages}…`,Math.round(((pageNumber-1+message.progress)/pdf.numPages)*90));
    }});
    text+=`--- Page ${pageNumber} ---\n${result.data.text.trim()}\n\n`;
    canvas.width=0;canvas.height=0;
   }
   save(new Blob([text],{type:'text/plain;charset=utf-8'}),file.name.replace(/\.pdf$/i,'')+'-ocr.txt');
   updateProgress(status,`Recognized ${pdf.numPages} page(s). Downloaded extracted text.`,100);
  }catch(error){updateProgress(status,'PDF OCR failed: '+error.message)}
  finally{button.disabled=false}
 };
}
else if(id==='wordpdf'){
 b.innerHTML=`<div class="field"><label>CHOOSE WORD DOCUMENT (.DOCX)</label><input id="file" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></div><div class="result" id="status">Choose a DOCX document to preview and convert.</div><div id="word-preview" class="word-preview" hidden></div><button class="primary" id="go">Convert to PDF</button><p class="note">DOCX content is rendered in this browser. Complex Word layouts may differ; DOC and password-protected files are not supported.</p>`;
 $('#file').onchange=()=>{const file=$('#file').files[0];$('#status').textContent=file?`Selected ${file.name}`:'Choose a DOCX document to preview and convert.';$('#word-preview').hidden=true};
 $('#go').onclick=async()=>{
  const file=$('#file').files[0];if(!file)return alert('Choose a DOCX document');
  const button=$('#go'),status=$('#status'),preview=$('#word-preview');button.disabled=true;updateProgress(status,'Loading document converters…',10);
  try{
   const mammoth=await loadLibrary('mammoth','https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js');
   const html2pdf=await loadLibrary('html2pdf','https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.2/html2pdf.bundle.min.js');
   updateProgress(status,'Reading DOCX document…',35);
   const result=await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()});
   if(!result.value.trim())throw new Error('The DOCX document contains no convertible content');
   preview.innerHTML=result.value;preview.hidden=false;
   updateProgress(status,'Creating PDF…',65);
   await html2pdf().set({margin:12,filename:file.name.replace(/\.docx$/i,'')+'.pdf',image:{type:'jpeg',quality:.95},html2canvas:{scale:2,useCORS:true},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'},pagebreak:{mode:['css','legacy']}}).from(preview).save();
   recordDownload(file.name.replace(/\.docx$/i,'')+'.pdf');
   updateProgress(status,'PDF downloaded.'+(result.messages.length?' '+result.messages.length+' unsupported document element(s) were omitted.':''),100);
  }catch(error){updateProgress(status,'Word to PDF failed: '+error.message)}
  finally{button.disabled=false}
 };
}
 b.querySelectorAll('input[type="file"]').forEach(wireFileInput);
 $('#panel').scrollIntoView({behavior:'smooth'});
}
function save(blob,name){
 if(!blob)throw new Error('The output file could not be created');
 const url=URL.createObjectURL(blob),anchor=document.createElement('a');anchor.href=url;anchor.download=name;anchor.click();
 setTimeout(()=>URL.revokeObjectURL(url),1200);recordDownload(name);
}
function readData(file){return new Promise((resolve,reject)=>{const reader=new FileReader;reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Could not read '+file.name));reader.readAsDataURL(file)})}
function loadImage(src){return new Promise((resolve,reject)=>{const image=new Image;image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Could not open image'));image.src=src})}
$$('.grid button').forEach(x=>x.onclick=()=>open(x.dataset.id));$('#close').onclick=()=>$('#panel').classList.remove('show');
const savedTheme=localStorage.getItem('allconvert-theme');
if(savedTheme==='light'){document.body.classList.remove('dark')}
if(savedTheme===null){document.body.classList.add('dark')}
const syncTheme=dark=>{
  $('#theme').textContent=dark?'☀':'☾';
  $('#theme').setAttribute('aria-label',`Switch to ${dark?'light':'dark'} theme`);
  $('#theme').title=`Switch to ${dark?'light':'dark'} theme`;
  document.querySelector('meta[name="theme-color"]').content=dark?'#0b1020':'#f5f7fc';
};
syncTheme(document.body.classList.contains('dark'));
$('#theme').onclick=()=>{
  const dark=document.body.classList.toggle('dark');
  localStorage.setItem('allconvert-theme',dark?'dark':'light');
  syncTheme(dark);
};
let activeFilter='all';
const filterCards=()=>{
 const query=$('#search').value.trim().toLowerCase();
 $$('.grid button').forEach(card=>{
  const matchesQuery=(card.innerText+' '+card.dataset.id).toLowerCase().includes(query);
  const matchesFilter=activeFilter==='all'||card.dataset.kind===activeFilter;
  card.hidden=!(matchesQuery&&matchesFilter);
 });
};
$('#search').oninput=filterCards;
$$('.filter').forEach(x=>x.onclick=()=>{
  $$('.filter').forEach(y=>y.classList.remove('active'));
  x.classList.add('active');activeFilter=x.dataset.filter;filterCards();
});
$('#clear-history').onclick=()=>{localStorage.removeItem('allconvert-history');renderHistory()};
renderHistory();
document.addEventListener('keydown',event=>{
 if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){event.preventDefault();$('#search').focus()}
 if(event.key==='Escape'&&document.activeElement===$('#search')){$('#search').value='';filterCards();$('#search').blur()}
});
