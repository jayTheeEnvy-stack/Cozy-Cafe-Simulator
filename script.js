// Page Navigation
function showPage(pageId){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.getElementById(pageId).classList.add('active');}

// Player
let playerLevel=1, playerEXP=0, unlockedSyrups=['chocolate'];
function updatePlayerInfo(){
  document.getElementById('player-level').textContent=Math.floor(playerLevel);
  document.getElementById('player-exp').textContent=Math.floor(playerEXP);
  const currentLevelBase=Math.floor(playerLevel)-1;
  const expForCurrentLevel=currentLevelBase*10;
  const expTowardNext=playerEXP-expForCurrentLevel;
  const expPercent=Math.min((expTowardNext/10)*100,100);
  document.getElementById('exp-bar').style.width=expPercent+'%';
}

// Recipes
const recipes={
  "Espresso": {cup:"small", addons:[]},
  "Americano": {cup:"big", addons:["hot water"]},
  "Latte": {cup:"big", addons:["steamed milk"]},
  "Iced Americano": {cup:"glass", addons:["ice","cold water"]},
  "Iced Latte": {cup:"glass", addons:["ice","cold milk"]},
  "Strawberry Americano": {cup:"big", addons:["strawberry","hot water"]},
  "Strawberry Iced Americano": {cup:"big", addons:["strawberry","ice","cold water"]},
  "Chocolate Americano": {cup:"big", addons:["chocolate","hot water"]},
  "Chocolate Iced Americano": {cup:"big", addons:["chocolate","ice","cold water"]},
  "Vanilla Americano": {cup:"big", addons:["vanilla","hot water"]},
  "Vanilla Iced Americano": {cup:"big", addons:["vanilla","ice","cold water"]},
  "Strawberry Latte": {cup:"big", addons:["strawberry","steamed milk"]},
  "Strawberry Iced Latte": {cup:"big", addons:["strawberry","ice","cold milk"]},
  "Chocolate Latte": {cup:"big", addons:["chocolate","steamed milk"]},
  "Chocolate Iced Latte": {cup:"big", addons:["chocolate","ice","cold milk"]},
  "Vanilla Latte": {cup:"big", addons:["vanilla","steamed milk"]},
  "Vanilla Iced Latte": {cup:"big", addons:["vanilla","ice","cold milk"]}
};
const drinkNames=Object.keys(recipes);

// Order State
let currentOrder={}, grindPercent=0, brewPercent=0, selectedCup=null, toppingsAdded=[], grindInterval, brewInterval;

// Take Order
function takeOrder(){
  // Filter drinks based on unlocked syrups
  const availableDrinks = drinkNames.filter(drinkName => {
    const addons = recipes[drinkName].addons;
    // If drink has a locked syrup, exclude it
    for (const addon of addons) {
      if (['chocolate','strawberry','vanilla'].includes(addon) && !unlockedSyrups.includes(addon)) {
        return false; // locked, not available
      }
    }
    return true; // all good
  });

  if (availableDrinks.length === 0) {
    alert("No available drinks! Unlock some syrups by leveling up.");
    return;
  }

  const drinkName = availableDrinks[Math.floor(Math.random() * availableDrinks.length)];
  currentOrder = { name: drinkName, ...recipes[drinkName] };
  grindPercent = 0; 
  brewPercent = 0; 
  selectedCup = null; 
  toppingsAdded = [];
  
  document.getElementById('current-order-text').textContent = `Order: ${currentOrder.name}`;
  populateCups();
  showPage('take-order-page');
}


// Cups
const cupOptionsDiv=document.getElementById('cup-options');
function populateCups(){
  cupOptionsDiv.innerHTML='';
  ['small','big','glass'].forEach(cup=>{
    const btn=document.createElement('button');
    btn.textContent=cup; btn.classList.add('cup-btn');
    btn.onclick=()=>{selectedCup=cup; document.querySelectorAll('.cup-btn').forEach(b=>b.classList.remove('disabled')); btn.classList.add('disabled');};
    cupOptionsDiv.appendChild(btn);
  });
}
function startGrindingStation(){if(!selectedCup){alert("Select a cup!"); return;} grindPercent=0; document.getElementById('grind-progress').style.width='0%'; document.getElementById('grind-cup-fill').style.height='0%'; showPage('grind-page'); updateCupFill('grind');}

// Cup Fill + Steam
function updateSteam(layerId, fillPercent){
  const layer=document.getElementById(layerId); layer.innerHTML='';
  const steamCount=Math.floor(fillPercent/20);
  for(let i=0;i<steamCount;i++){
    const steam=document.createElement('div'); steam.classList.add('steam');
    steam.style.left=Math.random()*70+10+'%'; steam.style.animationDelay=(i*0.4)+'s';
    steam.style.opacity=Math.min(fillPercent/100,1);
    layer.appendChild(steam);
  }
}
function updateCupFill(progressId){
  const fillDiv=progressId==='grind'?document.getElementById('grind-cup-fill'):
                progressId==='brew'?document.getElementById('brew-cup-fill'):
                document.getElementById('addons-cup-fill');
  const percent=progressId==='grind'?grindPercent:progressId==='brew'?brewPercent:50;
  fillDiv.style.height=Math.min(percent,100)+'%';
  if(progressId==='grind'||progressId==='brew'){updateSteam(progressId==='grind'?'grind-steam':'brew-steam',percent);}
  else updateSteam('addons-steam',50);
}

// Grinding
function startGrind(){clearInterval(grindInterval); document.getElementById('grind-cup').classList.add('cup-rocking'); grindInterval=setInterval(()=>{grindPercent+=20;if(grindPercent>120)grindPercent=120; document.getElementById('grind-progress').style.width=grindPercent+'%'; updateCupFill('grind');},1500);}
function stopGrind(){clearInterval(grindInterval); document.getElementById('grind-cup').classList.remove('cup-rocking');}
function resetGrind(){clearInterval(grindInterval); grindPercent=0; document.getElementById('grind-progress').style.width='0%'; updateCupFill('grind'); document.getElementById('grind-cup').classList.remove('cup-rocking');}
function goToBrew(){brewPercent=0; document.getElementById('brew-progress').style.width='0%'; showPage('brew-page'); updateCupFill('brew');}

// Brewing
function startBrew(){clearInterval(brewInterval); document.getElementById('brew-cup').classList.add('cup-rocking'); brewInterval=setInterval(()=>{brewPercent+=20;if(brewPercent>120)brewPercent=120; document.getElementById('brew-progress').style.width=brewPercent+'%'; updateCupFill('brew');},1500);}
function stopBrew(){clearInterval(brewInterval); document.getElementById('brew-cup').classList.remove('cup-rocking');}
function resetBrew(){clearInterval(brewInterval); brewPercent=0; document.getElementById('brew-progress').style.width='0%'; updateCupFill('brew'); document.getElementById('brew-cup').classList.remove('cup-rocking');}
function goToAddons(){populateAddons(); showPage('addons-page'); updateCupFill('addons');}

// Add-Ons
const addonsOptionsDiv=document.getElementById('addons-options');
function populateAddons(){
  addonsOptionsDiv.innerHTML='';
  const allAddons=['ice','hot water','cold water','milk','steamed milk','cold milk','chocolate','strawberry','vanilla'];
  allAddons.forEach(addon=>{
    const btn=document.createElement('button'); btn.textContent=addon; btn.classList.add('addon-btn');
    if(['chocolate','strawberry','vanilla'].includes(addon)&&!unlockedSyrups.includes(addon)){btn.classList.add('disabled'); btn.title="Locked";}
    btn.onclick=()=>{
      if(btn.classList.contains('disabled')) return;
      toppingsAdded.push(addon); btn.classList.add('disabled'); renderToppings();
    };
    addonsOptionsDiv.appendChild(btn);
  });
}
function renderToppings(){
  const layer=document.getElementById('toppings-layer'); layer.innerHTML='';
  toppingsAdded.forEach((t,i)=>{
    const div=document.createElement('div'); div.classList.add('topping',t); div.style.left=(20+i*15)+'%'; div.style.bottom='50%'; layer.appendChild(div);
  });
}
function resetToppings(){toppingsAdded=[]; populateAddons(); renderToppings();}

// Serve
function serveOrder(){
  let score=0;
  if(grindPercent>=80&&grindPercent<=100) score+=1;
  if(brewPercent>=80&&brewPercent<=100) score+=1;
  const requiredAddons=currentOrder.addons;
  toppingsAdded.forEach(t=>{if(requiredAddons.includes(t)) score+=1;});
  playerEXP+=score;
  playerLevel=1+playerEXP/10;
  updatePlayerInfo();
  if(playerLevel>=2&&!unlockedSyrups.includes('strawberry')) unlockedSyrups.push('strawberry');
  if(playerLevel>=3&&!unlockedSyrups.includes('vanilla')) unlockedSyrups.push('vanilla');
  document.getElementById('serve-message').textContent=`Order Served! Score: ${score} / ${2 + requiredAddons.length}`;
  showPage('serve-page');
}

// Recipe Book
function toggleRecipe(){
  const modal=document.getElementById('recipe-modal');
  if(modal.style.display==='flex'){modal.style.display='none'; return;}
  modal.style.display='flex';
  const ul=modal.querySelector('ul'); ul.innerHTML='';
  for(const [drink,data] of Object.entries(recipes)){
    let allowed=true;
    for(const addon of data.addons){
      if(['chocolate','strawberry','vanilla'].includes(addon)&&!unlockedSyrups.includes(addon)){allowed=false;break;}
    }
    const li=document.createElement('li'); li.textContent=`${drink}: ${data.cup} cup, ${data.addons.join(', ')}`;
    if(!allowed) li.style.opacity='0.4';
    ul.appendChild(li);
  }
}
