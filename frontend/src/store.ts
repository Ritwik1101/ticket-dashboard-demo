import create from 'zustand'

type State = {
  email: string | null,
  setEmail: (e: string|null)=>void,
  showUserInfo: boolean,
  setShowUserInfo: (b:boolean)=>void,
  activities: any[],
  pushActivity: (a:any)=>void,
}

export const useStore = create<State>((set)=>({
  email: null,
  setEmail: (e)=>set({email:e}),
  showUserInfo: false,
  setShowUserInfo: (b)=>set({showUserInfo:b}),
  activities: [],
  pushActivity: (a)=>set(state=>({activities:[a, ...state.activities]}))
}))

// export for imports
export const { useStore: useStoreHook } = { useStore };
