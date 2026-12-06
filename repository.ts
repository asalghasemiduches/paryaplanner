import {db} from '../db/database'
import type {BaseRecord,Task,Goal} from '../types'
const stamp=()=>new Date().toISOString()
export const repository={
 async addTask(input:Omit<Task,'id'|'createdAt'|'updatedAt'>){const t=stamp();const row={...input,id:crypto.randomUUID(),createdAt:t,updatedAt:t} as Task;await db.tasks.add(row);return row},
 async updateTask(id:string,patch:Partial<Task>){await db.tasks.update(id,{...patch,updatedAt:stamp()})},
 async addRecord(table:'journal'|'dreams'|'letters'|'timeline'|'reviews'|'routines'|'vision'|'challenges'|'memories',input:Omit<BaseRecord,'id'|'createdAt'|'updatedAt'>){const t=stamp();const row={...input,id:crypto.randomUUID(),createdAt:t,updatedAt:t} as BaseRecord;await db.table(table).add(row);return row},
 async updateGoal(id:string,patch:Partial<Goal>){const goal=await db.goals.get(id);if(!goal)return;const updatedAt=stamp();const progress=patch.progress??goal.progress;await db.goals.update(id,{...patch,updatedAt,history:[...(goal.history??[]),{date:updatedAt,progress}]})}
}
