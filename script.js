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
function open(id){$('#panel').classList.add('show');$('#title').textContent=names[id];let b=$('#body');b.innerHTML='';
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
else if(id==='image'){b.innerHTML=`<div class="field"><label>CHOOSE IMAGE</label><input id="file" type="file" accept="image/*"></div><div class="form" style="margin-top:12px"><div class="field"><label>OUTPUT</label><select id="fmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></div><div class="field"><label>QUALITY</label><input id="q" type="range" min=".2" max="1" step=".05" value=".85"></div><div class="field"><label>MAX WIDTH PX (0 = original)</label><input id="w" type="number" value="0"></div></div><div id="status" class="result">Choose an image.</div><button class="primary" id="go">Convert & download</button>`;let im;$('#file').onchange=e=>{let f=e.target.files[0];if(!f)return;im=new Image;im.onload=()=>$('#status').textContent=`Loaded ${f.name}: ${im.width} × ${im.height}px`;im.src=URL.createObjectURL(f)};$('#go').onclick=()=>{if(!im)return alert('Choose an image');let w=+$('#w').value||im.width,h=Math.round(im.height*w/im.width),c=document.createElement('canvas');if(!$('#w').value||+$('#w').value===0){w=im.width;h=im.height}c.width=w;c.height=h;let x=c.getContext('2d');if($('#fmt').value==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,w,h)}x.drawImage(im,0,0,w,h);c.toBlob(blob=>save(blob,'converted.'+($('#fmt').value==='image/jpeg'?'jpg':$('#fmt').value==='image/png'?'png':'webp')),$('#fmt').value,+$('#q').value)};}
else if(id==='imgpdf'){b.innerHTML=`<div class="field"><label>CHOOSE IMAGES</label><input id="files" type="file" accept="image/*" multiple></div><div class="field" style="margin-top:12px"><label>PAGE SIZE</label><select id="size"><option value="a4">A4</option><option value="letter">Letter</option></select></div><div class="result" id="status">Select images to combine.</div><button class="primary" id="go">Create PDF</button>`;$('#files').onchange=()=>$('#status').textContent=$('#files').files.length+' image(s) selected';$('#go').onclick=async()=>{let fs=[...$('#files').files];if(!fs.length)return alert('Select images');let {jsPDF}=window.jspdf,doc;for(let i=0;i<fs.length;i++){let data=await readData(fs[i]),im=await loadImage(data);if(!doc)doc=new jsPDF({orientation:im.width>im.height?'l':'p',unit:'mm',format:$('#size').value});else doc.addPage($('#size').value,im.width>im.height?'l':'p');let pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight(),s=Math.min(pw/im.width,ph/im.height),w=im.width*s,h=im.height*s;doc.addImage(data,'JPEG',(pw-w)/2,(ph-h)/2,w,h)}doc.save('images-to-pdf.pdf')};}
else if(id==='pdfimg'){b.innerHTML=`<div class="field"><label>CHOOSE PDF</label><input id="file" type="file" accept="application/pdf"></div><div class="field" style="margin-top:12px"><label>IMAGE QUALITY</label><select id="scale"><option value="1">Standard</option><option value="1.5">High</option><option value="2">Very high</option></select></div><div class="result" id="status">Choose PDF then convert pages to PNG.</div><button class="primary" id="go">Convert pages</button><p class="note">PDF.js loads from a CDN; internet is required.</p>`;$('#go').onclick=async()=>{let f=$('#file').files[0];if(!f)return alert('Choose PDF');try{pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';let pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;for(let n=1;n<=pdf.numPages;n++){let p=await pdf.getPage(n),vp=p.getViewport({scale:+$('#scale').value}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;await new Promise(res=>c.toBlob(blob=>{save(blob,'page-'+n+'.png');res()},'image/png'))}$('#status').textContent=pdf.numPages+' page(s) exported.'}catch(e){$('#status').textContent='Unable to read PDF; it may be protected or damaged.'}};}
else if(id==='ocr'){
 b.innerHTML=`<div class="field"><label>CHOOSE IMAGE</label><input id="file" type="file" accept="image/*"></div><div class="result" id="status">Choose an image to recognize its text.</div><button class="primary" id="go">Recognize text</button><button class="secondary" id="copy" disabled>Copy text</button><p class="note">English OCR engine loads on demand from a CDN. Your image is processed in this browser.</p>`;
 $('#go').onclick=async()=>{
  const file=$('#file').files[0];if(!file)return alert('Choose an image');
  const button=$('#go'),status=$('#status');button.disabled=true;status.textContent='Loading OCR engine…';
  try{
   const Tesseract=await loadLibrary('Tesseract','https://cdn.jsdelivr.net/npm/tesseract.js@4.1.1/dist/tesseract.min.js');
   status.textContent='Recognizing text…';
   const result=await Tesseract.recognize(file,'eng');
   status.textContent=result.data.text.trim()||'No text was found in this image.';
   $('#copy').disabled=!result.data.text.trim();
  }catch(error){status.textContent='OCR failed: '+error.message}
  finally{button.disabled=false}
 };
 $('#copy').onclick=()=>navigator.clipboard.writeText($('#status').textContent);
}
else if(id==='pdfocr'){
 b.innerHTML=`<div class="field"><label>CHOOSE SCANNED PDF</label><input id="file" type="file" accept="application/pdf"></div><div class="field" style="margin-top:12px"><label>RENDER QUALITY</label><select id="scale"><option value="1.5">Standard</option><option value="2">High</option></select></div><div class="result" id="status">Choose a scanned PDF to recognize its pages.</div><button class="primary" id="go">Recognize PDF text</button><p class="note">OCR runs page by page in your browser. The PDF.js and English OCR engines load on demand from CDNs.</p>`;
 $('#go').onclick=async()=>{
  const file=$('#file').files[0];if(!file)return alert('Choose a PDF');
  const button=$('#go'),status=$('#status');button.disabled=true;status.textContent='Loading PDF and OCR engines…';
  try{
   await loadLibrary('Tesseract','https://cdn.jsdelivr.net/npm/tesseract.js@4.1.1/dist/tesseract.min.js');
   pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
   const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
   let text='';
   for(let pageNumber=1;pageNumber<=pdf.numPages;pageNumber++){
    status.textContent=`Recognizing page ${pageNumber} of ${pdf.numPages}…`;
    const page=await pdf.getPage(pageNumber),viewport=page.getViewport({scale:+$('#scale').value}),canvas=document.createElement('canvas');
    canvas.width=viewport.width;canvas.height=viewport.height;
    await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
    const result=await window.Tesseract.recognize(canvas,'eng');
    text+=`--- Page ${pageNumber} ---\n${result.data.text.trim()}\n\n`;
    canvas.width=0;canvas.height=0;
   }
   save(new Blob([text],{type:'text/plain;charset=utf-8'}),file.name.replace(/\.pdf$/i,'')+'-ocr.txt');
   status.textContent=`Recognized ${pdf.numPages} page(s). Downloaded extracted text.`;
  }catch(error){status.textContent='PDF OCR failed: '+error.message}
  finally{button.disabled=false}
 };
}
else if(id==='wordpdf'){
 b.innerHTML=`<div class="field"><label>CHOOSE WORD DOCUMENT (.DOCX)</label><input id="file" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></div><div class="result" id="status">Choose a DOCX document to preview and convert.</div><div id="word-preview" class="word-preview" hidden></div><button class="primary" id="go">Convert to PDF</button><p class="note">DOCX content is rendered in this browser. Complex Word layouts may differ; DOC and password-protected files are not supported.</p>`;
 $('#file').onchange=()=>{const file=$('#file').files[0];$('#status').textContent=file?`Selected ${file.name}`:'Choose a DOCX document to preview and convert.';$('#word-preview').hidden=true};
 $('#go').onclick=async()=>{
  const file=$('#file').files[0];if(!file)return alert('Choose a DOCX document');
  const button=$('#go'),status=$('#status'),preview=$('#word-preview');button.disabled=true;status.textContent='Loading document converters…';
  try{
   const mammoth=await loadLibrary('mammoth','https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js');
   const html2pdf=await loadLibrary('html2pdf','https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.2/html2pdf.bundle.min.js');
   const result=await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()});
   if(!result.value.trim())throw new Error('The DOCX document contains no convertible content');
   preview.innerHTML=result.value;preview.hidden=false;
   status.textContent='Creating PDF…';
   await html2pdf().set({margin:12,filename:file.name.replace(/\.docx$/i,'')+'.pdf',image:{type:'jpeg',quality:.95},html2canvas:{scale:2,useCORS:true},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'},pagebreak:{mode:['css','legacy']}}).from(preview).save();
   status.textContent='PDF downloaded.'+(result.messages.length?' '+result.messages.length+' unsupported document element(s) were omitted.':'');
  }catch(error){status.textContent='Word to PDF failed: '+error.message}
  finally{button.disabled=false}
 };
}
$('#panel').scrollIntoView({behavior:'smooth'});}
function save(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1200)}function readData(f){return new Promise(r=>{let x=new FileReader;x.onload=()=>r(x.result);x.readAsDataURL(f)})}function loadImage(src){return new Promise(r=>{let i=new Image;i.onload=()=>r(i);i.src=src})}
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
$('#search').oninput=()=>{
  const q=$('#search').value.toLowerCase();
  $$('.grid button').forEach(x=>x.hidden=!(x.innerText+' '+x.dataset.id).toLowerCase().includes(q));
};
$$('.filter').forEach(x=>x.onclick=()=>{
  $$('.filter').forEach(y=>y.classList.remove('active'));
  x.classList.add('active');
  $$('.grid button').forEach(y=>y.hidden=x.dataset.filter!=='all'&&y.dataset.kind!==x.dataset.filter);
});
