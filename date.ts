import {toJalaali,toGregorian,jalaaliMonthLength} from 'jalaali-js'
export const todayKey=()=>{const j=toJalaali(new Date());return `${j.jy}/${String(j.jm).padStart(2,'0')}/${String(j.jd).padStart(2,'0')}`}
export const toPersianDate=(d=new Date())=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(d)
export const monthLabel=(y:number,m:number)=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',{month:'long'}).format(new Date(toGregorian(y,m,1).gy,toGregorian(y,m,1).gm-1,1))+` ${new Intl.NumberFormat('fa-IR').format(y)}`
export function monthGrid(y:number,m:number){const g=toGregorian(y,m,1);const offset=(new Date(g.gy,g.gm-1,g.gd).getDay()+1)%7;return [...Array(offset).fill(null),...Array.from({length:jalaaliMonthLength(y,m)},(_,i)=>i+1)]}
export const currentJalaliMonth=()=>{const {jy,jm}=toJalaali(new Date());return {year:jy,month:jm}}
export const keyFor=(y:number,m:number,d:number)=>`${y}/${String(m).padStart(2,'0')}/${String(d).padStart(2,'0')}`
export const persianNumber=(n:number)=>new Intl.NumberFormat('fa-IR').format(n)
