"use strict";
const $=s=>document.querySelector(s);
const dlg=$("#demo-dialog"), content=$("#demo-content"), title=$("#demo-title");
$("#year").textContent=new Date().getFullYear();
$("#navtoggle").addEventListener("click",()=>{const open=$("#navlinks").classList.toggle("open");$("#navtoggle").setAttribute("aria-expanded",open)});
document.querySelectorAll(".navlinks a").forEach(a=>a.addEventListener("click",()=>{$("#navlinks").classList.remove("open");$("#navtoggle").setAttribute("aria-expanded","false")}));
$("#close-demo").addEventListener("click",()=>dlg.close());dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
function log(list,text){const li=document.createElement("li");li.textContent=text;list.prepend(li);}
function order(){
 title.textContent="Order processing simulator";
 content.innerHTML='<div class="demo-box"><div class="result-row"><span>Available inventory · Notebooks</span><strong id="stock">12</strong></div><p>Queue orders, then process the batch using a single atomic inventory update per order.</p><div class="controls"><label>Quantity<input id="qty" type="number" min="1" max="100" value="4"></label><button class="button secondary" id="queue">Queue order</button><button class="button primary" id="process">Process batch</button></div><p class="demo-status" id="ostatus" role="status">No pending orders.</p><ul class="demo-log" id="olog"></ul></div><button class="button secondary" id="reset">Reset example</button>';
 let stock=12,queue=[],id=1;
 const refresh=()=>{$("#stock").textContent=stock;$("#ostatus").textContent=queue.length+" pending order(s)";};
 $("#queue").onclick=()=>{let q=Number($("#qty").value);if(!Number.isInteger(q)||q<1||q>100){$("#ostatus").textContent="Enter a whole quantity from 1 to 100.";return;}queue.push({id:id++,q});log($("#olog"),"QUEUED · Order "+(id-1)+" · "+q+" units");refresh();};
 $("#process").onclick=()=>{if(!queue.length){$("#ostatus").textContent="Queue at least one order first.";return;}let pass=0,fail=0;while(queue.length){const o=queue.shift();if(o.q<=stock){stock-=o.q;pass++;log($("#olog"),"PROCESSED · Order "+o.id+" · "+o.q+" units reserved");}else{fail++;log($("#olog"),"REJECTED · Order "+o.id+" · insufficient stock");}}refresh();$("#ostatus").textContent=pass+" processed · "+fail+" rejected · inventory never goes negative.";};
 $("#reset").onclick=order;
}
function food(){
 title.textContent="Food delivery API explorer";
 content.innerHTML='<div class="demo-box"><p>Select a sample role and endpoint to see the response and authorization rules.</p><div class="controls"><label>Role<select id="role"><option>Guest</option><option>Customer</option><option>Admin</option></select></label><label>Endpoint<select id="endpoint"><option value="menu">GET /api/menu</option><option value="create">POST /api/orders</option><option value="orders">GET /api/orders</option><option value="admin">GET /api/admin/orders</option></select></label><button class="button primary" id="send">Send request</button></div><p class="demo-status" id="fstatus" role="status">Ready to send a request.</p><pre class="demo-code" id="response">{}</pre><button class="button secondary" id="reset">Reset example</button></div>';
 let orders=[];let next=1;
 $("#send").onclick=()=>{const role=$("#role").value,ep=$("#endpoint").value;let status=200,response;
 if(ep==="menu"){response=[{id:1,name:"Paneer bowl",price:8.5},{id:2,name:"Veg wrap",price:6.5}];}
 else if(role==="Guest"){status=401;response={error:"Authentication required"};}
 else if(ep==="admin"&&role!=="Admin"){status=403;response={error:"Admin role required"};}
 else if(ep==="create"){status=201;const o={id:next++,customer:"demo-customer",items:[{menuId:1,quantity:1}],status:"PENDING"};orders.push(o);response=o;}
 else{response=orders.slice();}
 $("#fstatus").textContent=({200:"200 OK",201:"201 Created",401:"401 Unauthorized",403:"403 Forbidden"})[status];$("#response").textContent=JSON.stringify(response,null,2);};$("#reset").onclick=food;
}
function warehouse(){
 title.textContent="Smart warehouse simulator";
 content.innerHTML='<div class="demo-box"><p>Select a grid cell. Add cargo to an empty cell or remove cargo from an occupied cell.</p><div class="demo-grid" id="grid"></div><div class="controls" style="margin-top:16px"><label>Cargo reference<input id="cargo" maxlength="12" value="CARGO-01"></label><button class="button primary" id="place">Place cargo</button><button class="button secondary" id="remove">Remove cargo</button></div><p class="demo-status" id="wstatus" role="status">Select a cell to begin.</p><h3>Transaction history</h3><ul class="demo-log" id="wlog"></ul></div><button class="button secondary" id="reset">Reset example</button>';
 let cells=Array(12).fill(""), selected=-1;cells[1]="A1";cells[6]="B2";
 function render(){const grid=$("#grid");grid.replaceChildren();cells.forEach((v,i)=>{const b=document.createElement("button");b.className="demo-cell"+(v?" filled":"")+(i===selected?" selected":"");b.textContent=v||"Empty";b.setAttribute("aria-label","Cell "+(i+1)+": "+(v||"empty"));b.setAttribute("aria-pressed",i===selected);b.onclick=()=>{selected=i;render();$("#wstatus").textContent="Selected cell "+(i+1)+" ("+(v||"empty")+")";};grid.append(b);});}
 $("#place").onclick=()=>{const v=$("#cargo").value.trim();if(selected<0||!v){$("#wstatus").textContent="Select a cell and enter a cargo reference.";return;}if(cells[selected]||cells.includes(v)){$("#wstatus").textContent="Cell occupied or cargo reference already stored.";return;}cells[selected]=v;log($("#wlog"),"PLACED · "+v+" → cell "+(selected+1));$("#wstatus").textContent="Cargo placed.";render();};
 $("#remove").onclick=()=>{if(selected<0||!cells[selected]){$("#wstatus").textContent="Select an occupied cell.";return;}log($("#wlog"),"REMOVED · "+cells[selected]+" from cell "+(selected+1));cells[selected]="";$("#wstatus").textContent="Cargo removed.";render();};$("#reset").onclick=warehouse;render();
}
const demos={order,food,warehouse};
function openDemo(key){if(!demos[key])return;demos[key]();if(!dlg.open)dlg.showModal();}
document.querySelectorAll("[data-demo]").forEach(b=>b.onclick=()=>openDemo(b.dataset.demo));
const requested=new URLSearchParams(location.search).get("demo");if(requested)openDemo(requested);
