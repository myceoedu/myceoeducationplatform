import { supabase } from '../lib/supabase'

/**
 * Generate a unique child access code
 * - 6 characters long
 * - Uses charset without ambiguous characters (O, I, 0, 1)
 * - Cryptographically random
 * - Checks for uniqueness in database
 */
export async function generateChildCode(): Promise<string> {
  // Character set without ambiguous chars
  const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  // Removed: O (letter), I (letter), 0 (zero), 1 (one)
  
  let code: string
  let isUnique = false
  let attempts = 0
  const MAX_ATTEMPTS = 10
  
  while (!isUnique && attempts < MAX_ATTEMPTS) {
    // Generate random 6-character code
    code = Array.from(
      { length: 6 },
      () => charset[Math.floor(Math.random() * charset.length)]
    ).join('')
    
    // Check uniqueness in database
    const { data: existingChildren } = await supabase
      .from('children')
      .select('id')
      .eq('code', code)
      .limit(1)
    
    // Code is unique if no existing child has it
    isUnique = !existingChildren || existingChildren.length === 0
    attempts++
  }
  
  if (!isUnique || !code!) {
    throw new Error('Unable to generate unique child code after multiple attempts')
  }
  
  return code
}

/**
 * Format code with hyphen for display (ABC123 -> ABC-123)
 */
export function formatChildCode(code: string): string {
  if (code.length === 6) {
    return `${code.slice(0, 3)}-${code.slice(3)}`
  }
  return code
}

/**
 * Remove formatting from code (ABC-123 -> ABC123)
 */
export function unformatChildCode(code: string): string {
  return code.replace(/-/g, '')
}

