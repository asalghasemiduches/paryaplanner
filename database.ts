import Dexie,{type Table} from 'dexie'
import type {Task,Habit,Goal,Checkin,Transaction,FocusSession,XPEvent,BaseRecord,CalendarEvent,VisionImage,MonthlyBudget,SavingsGoal,AppSetting} from '../types'

class PariyaDB extends Dexie {
 tasks!:Table<Task,string>; habits!:Table<Habit,string>; goals!:Table<Goal,string>; checkins!:Table<Checkin,string>
 journal!:Table<BaseRecord,string>; dreams!:Table<BaseRecord,string>; letters!:Table<BaseRecord,string>; timeline!:Table<BaseRecord,string>
 transactions!:Table<Transaction,string>; focus!:Table<FocusSession,string>; xp!:Table<XPEvent,string>; reviews!:Table<BaseRecord,string>
 routines!:Table<BaseRecord,string>; vision!:Table<BaseRecord,string>; challenges!:Table<BaseRecord,string>; memories!:Table<BaseRecord,string>
 events!:Table<CalendarEvent,string>; visionImages!:Table<VisionImage,string>; budgets!:Table<MonthlyBudget,string>; savingsGoals!:Table<SavingsGoal,string>; settings!:Table<AppSetting,string>
 constructor(){
  super('pariya-little-universe')
  this.version(2).stores({tasks:'id,date,completed,category,priority',habits:'id,title',goals:'id,date,status,category',checkins:'date',journal:'id,date,category',dreams:'id,date,status,category',letters:'id,date,category',timeline:'id,date,category',transactions:'id,date,type,category',focus:'id,date',xp:'id,date,sourceId',reviews:'id,date,category',routines:'id,date,category',vision:'id,date,category',challenges:'id,date,category',memories:'id,date,category'})
  this.version(3).stores({tasks:'id,date,completed,category,priority,goalId,repeat,updatedAt,&[recurrenceSourceId+date]',habits:'id,title,updatedAt',goals:'id,date,status,category,endDate,updatedAt',checkins:'date',journal:'id,date,category,updatedAt',dreams:'id,date,status,category,updatedAt',letters:'id,date,category,updatedAt',timeline:'id,date,category,updatedAt',transactions:'id,date,type,category,updatedAt',focus:'id,date,updatedAt',xp:'id,date,sourceId,updatedAt',reviews:'id,date,category,updatedAt',routines:'id,date,category,updatedAt',vision:'id,date,category,updatedAt',challenges:'id,date,category,updatedAt',memories:'id,date,category,updatedAt',events:'id,date,category,updatedAt',visionImages:'id,category,goalId,updatedAt',budgets:'id,month,category,updatedAt',savingsGoals:'id,deadline,updatedAt',settings:'key',privateVault:'id'})
  this.version(3).upgrade(async tx=>{
   const names=['tasks','goals','journal','dreams','letters','timeline','transactions','reviews','routines','vision','challenges','memories','focus','xp','habits']
   for(const name of names){const table=tx.table(name);await table.toCollection().modify((row:any)=>{row.createdAt=row.createdAt??new Date().toISOString();row.updatedAt=row.updatedAt??row.createdAt})}
  })
 }
}
export const db=new PariyaDB()
export const recordTables=['journal','dreams','letters','timeline','reviews','routines','vision','challenges','memories'] as const
export const backupTables=['tasks','habits','goals','checkins','journal','dreams','letters','timeline','transactions','focus','xp','reviews','routines','vision','challenges','memories','events','visionImages','budgets','savingsGoals','settings','privateVault'] as const
