import {create} from 'zustand'

import {persist} from 'zustand/middleware'

interface AuthState {
    isAuthenticated: boolean
    user: { name: string; email: string } | null
    login: (email: string, password: string) => boolean
    logout: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            isAuthenticated: false,
            user: null,
            login: (email, password) => {
                // Simulate authentication logic
                if (!email.trim() || !password.trim()) return false
            
            set({isAuthenticated: true, user:{name: email.split('@')[0], email,}, })

                return true
               
            },
            logout: () => set({
                isAuthenticated: false, user: null,
            }),
        }
        ),
        {name: 'task-manager-auth'},
    ),

)