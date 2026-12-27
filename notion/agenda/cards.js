const {chromium}=require('playwright'),fs=require('fs');
const I='/tmp/ag/icons/';
const B={ai:['#eaf0f7','#2f5478'],matcha:['#edf3e6','#4d7a45'],sakura:['#fbeaec','#b8505f'],yuzu:['#fbf1da','#a8781c']};
const C=[['dni','identification_card','ai','証'],['llamar','telephone_receiver','sakura','声'],['casacas','coat','yuzu','服'],
['ropa','basket','matcha','洗'],['cuarto','broom','matcha','掃'],['cocinar','cooking','matcha','食'],['agua-jalar','bucket','matcha','水'],['compu','laptop','matcha','磨'],['pizarras','sponge','matcha','拭'],['partido','soccer_ball','matcha','遊'],
['agua','droplet','ai','水'],['luz','light_bulb','yuzu','光'],['internet','globe_with_meridians','ai','網'],['celular','mobile_phone','sakura','携'],['spotify','headphone','matcha','音'],['chatgpt','speech_balloon','yuzu','話'],['claude','sparkles','sakura','知'],['general','pushpin','yuzu','事']];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:540}});
for(const [n,ic,c,k] of C){const [bg,fg]=B[c];const img='data:image/png;base64,'+fs.readFileSync(I+ic+'.png').toString('base64');
await p.setContent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="540" style="display:block">
<defs><pattern id="s" width="80" height="40" patternUnits="userSpaceOnUse"><g fill="${bg}" stroke="${fg}" stroke-opacity=".22" stroke-width="2">${[[0,40],[80,40],[40,20],[0,0],[80,0]].sort((a,b)=>a[1]-b[1]).map(([x,y])=>[40,30,20,10].map(r=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')).join('')}</g></pattern>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></linearGradient></defs>
<rect width="900" height="540" fill="${bg}"/><rect y="300" width="900" height="240" fill="url(#s)"/><rect y="299" width="900" height="170" fill="url(#g)"/>
<circle cx="450" cy="265" r="190" fill="#fff" opacity=".8"/><circle cx="742" cy="118" r="62" fill="${fg}"/>
<text x="742" y="141" text-anchor="middle" font-size="66" fill="#fff" font-family="Noto Serif CJK JP,serif">${k}</text>
<ellipse cx="450" cy="412" rx="120" ry="16" fill="#000" opacity=".08"/>
<image href="${img}" x="310" y="125" width="280" height="280"/></svg>`);
await p.evaluate(()=>document.body.style.margin=0);await p.screenshot({path:'/tmp/ag/out/'+n+'.png'});}
await b.close()})();
