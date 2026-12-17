import { useEffect, useState } from 'react';

const KEY = 'show_callouts';

/** "Show callouts" switch, remembered on this device. */
export function useCallouts(): [boolean, () => void] {
  const [on, setOn] = useState(true);
  useEffect(() => { setOn(localStorage.getItem(KEY) !== '0'); }, []);
  return [on, () => { localStorage.setItem(KEY, on ? '0' : '1'); setOn(!on); }];
}
