export type Priority='high'|'medium'|'low'
export type RepeatRule='none'|'daily'|'weekly'|'monthly'|'weekdays'|'custom'
export type Kind='tasks'|'goals'|'journal'|'dreams'|'letters'|'timeline'|'transactions'|'reviews'|'routines'|'vision'|'challenges'|'memories'
export interface SyncMeta { id:string; createdAt:string; updatedAt:string; deletedAt?:string; syncVersion?:number }
export interface BaseRecord extends SyncMeta { title:string; notes:string; date:string; category:string; [key:string]:unknown }
export interface Task extends BaseRecord { completed:boolean; priority:Priority; completedAt?:string; dueTime?:string; repeat?:RepeatRule; repeatDays?:number[]; originalDate?:string; recurrenceSourceId?:string; goalId?:string; reminderAt?:string; reminderEnabled?:boolean }
export interface Habit extends SyncMeta { title:string; color:string; days:number[]; completions:string[]; reminderAt?:string; reminderEnabled?:boolean }
export interface Goal extends BaseRecord { progress:number; startDate:string; endDate:string; status:string; steps:string[]; priority?:Priority; imageId?:string; history?:{date:string;progress:number;note?:string}[]; notesHistory?:{date:string;note:string}[] }
export interface Checkin { date:string; mood:string; energy:number; note:string; focusHours?:number }
export interface Transaction extends BaseRecord { amount:number; type:'income'|'expense'|'saving' }
export interface FocusSession extends SyncMeta { date:string; minutes:number; taskTitle:string }
export interface XPEvent extends SyncMeta { sourceId:string; sourceType:string; points:number; date:string; label:string }
export interface CalendarEvent extends BaseRecord { startTime?:string; endTime?:string; reminderAt?:string; reminderEnabled?:boolean; holiday?:boolean }
export interface VisionImage extends SyncMeta { title:string; description:string; category:string; goalId?:string; image:Blob; mimeType:string; updatedAt:string }
export interface MonthlyBudget extends SyncMeta { month:string; amount:number; category?:string }
export interface SavingsGoal extends SyncMeta { title:string; target:number; current:number; deadline?:string }
export interface AppSetting { key:string; value:unknown; updatedAt:string }
export interface PrivateVault { id:string; salt:string; verifier:string; iterations:number; ciphertext?:ArrayBuffer; iv?:Uint8Array; updatedAt:string }
export interface BackupData { schemaVersion:number; exportedAt:string; app:string; [key:string]:unknown }
