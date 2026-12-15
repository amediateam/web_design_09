import { useState } from 'react';
export const demoTabs=['Overview','Sales','Acquisition'] as const;
export type DemoTab=typeof demoTabs[number];
// TODO: inferred from build — local presentation state, not original interaction contract.
export function useDemoTabs(){return useState<DemoTab>('Overview')}
