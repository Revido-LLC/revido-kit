const safeMessages = new Set([
 'Enter a prompt to get started.',
 'Keep your prompt under 2,000 characters.',
 'Your current page could not be used for editing.',
 'Usage limit reached. Please try again later.',
 'A generation is already in progress.',
 'Check your prompt: use at most one quoted title.',
]);
/** Only display messages we control; provider errors and response bodies stay private. */
export function composeErrorMessage(error:unknown):string {
 return error instanceof Error && safeMessages.has(error.message) ? error.message : 'Generation is temporarily unavailable. Please try again.';
}
