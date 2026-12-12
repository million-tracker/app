const d=n=>{const x=new Date();x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
localStorage.setItem("tb_home","coach");
localStorage.setItem("tb_cl",JSON.stringify([{n:"Наташа",at:Date.now()-864e5*30},{n:"Олег",at:Date.now()-864e5*10}]));
const P=JSON.parse(localStorage.getItem("tb_plans")||"[]");const base=P[0];
const mk=(id,who,date,extra)=>Object.assign(JSON.parse(JSON.stringify(base)),{id,who,date},extra||{});
P.push(mk("pcT","Наташа",d(0)),mk("pcP","Наташа",d(-2)),mk("pcF","Наташа",d(3)),mk("pcS","Олег",d(1),{sent:1,chg:1}));
localStorage.setItem("tb_plans",JSON.stringify(P));
// notices (owner 11.12): coach «План доставлено: Олег» and, on the «Я» side, «Новий план від тренера ….» for an own plan
localStorage.setItem("tb_ntf",JSON.stringify([{k:"g:wSEED1",t:"g",at:Date.now()-36e5,n:"Олег",ids:["pcS"],m:1,d0:d(1),d1:d(1)},{k:"p:wSEED2",t:"p",at:Date.now()-72e5,c:"Ірина",ids:[base&&base.id].filter(Boolean),m:1,d0:base&&base.date,d1:base&&base.date,rp:[[d(2),"Ноги"]]}]));
