'use client'
 
import { useFormStatus } from 'react-dom'
 
export function SubmitButton() {
  const { pending } = useFormStatus()
 
  return (
    <button 
        type="submit" 
        disabled={pending}
        className='rounded-sm bg-amber-300 hover:scale-105 hover:bg-linear-90 from-amber-300 to-indigo-800 disabled:bg-gray-500'
    >
      Submit
    </button>
  )
}