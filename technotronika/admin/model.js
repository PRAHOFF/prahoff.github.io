export const dateKey = (offset=0,from=new Date()) => {
 const d=new Date(from);d.setDate(d.getDate()+offset);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
};
export const statuses=['Заявка','Записан','В работе','Готов','Выдан','Отменён'];
export const staff=['Алексей Миронов','Анна Орлова','Игорь Савин'];
export function seed(){
 const clients=['Анна Белова','Павел Левин','Ева Соколова','Иван Серов','Алина Волкова','Максим Денисов','Дарья Зимина','Роман Фомин'];
 const cars=['Toyota Corolla','BMW X3','Audi Q5','Volvo XC60','Kia Rio','Škoda Octavia','Mazda CX-5','Ford Focus'];
 const services=[['Диагностика',1400],['Замена масла',2700],['Шиномонтаж',3500],['Полировка кузова',8400],['Техобслуживание',9200],['Химчистка',6400]];
 const orders=[0,0,0,0,0,1,1,3,2,2,4,4,4,4,4,4].map((state,i)=>{
   const j=i%8, day=[0,0,0,0,0,1,1,0,0,0,0,-1,-2,-5,-10,-15][i];
   return {id:248-i,name:clients[j],car:cars[j],plate:'А'+(310+j)+'ДЕ 39',state,date:dateKey(day),
   time:((i%8)+10)+':00',box:String(i%3+1),master:staff[i%3],service:services[i%6][0],amount:services[i%6][1],
   paid:state===4?dateKey(day):'',note:'',done:false};
 });
 return {orders,services,expenses:[{date:dateKey(),label:'Расходные материалы',amount:850}],
 stock:[['Масло 5W-30',4,6],['Фильтр масляный',2,5],['Антифриз',1,3],['Очиститель',1,2],['Салфетки',25,10]]};
}
export function collision(orders,order,blocks=[]){
 if(blocks.some(b=>b.box==order.box&&b.date===order.date&&b.time>=order.time&&parseInt(b.time)<parseInt(order.time)+Number(order.duration||1)))return true;
 return [1,2,3].includes(order.state)&&orders.some(o=>o.id!==order.id&&[1,2,3].includes(o.state)&&o.date===order.date&&parseInt(o.time)<parseInt(order.time)+Number(order.duration||1)&&parseInt(order.time)<parseInt(o.time)+Number(o.duration||1)&&(o.box===order.box||o.master===order.master));
}
export function summary(data,start,end){
 const sum=(items)=>items.reduce((total,row)=>total+row.amount,0);
 const income=sum(data.orders.filter(o=>o.state===4&&o.paid>=start&&o.paid<=end));
 const costs=sum(data.expenses.filter(o=>o.date>=start&&o.date<=end));
 return {income,costs,net:income-costs};
}
