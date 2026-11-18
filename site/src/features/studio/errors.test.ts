import {describe,it,expect} from 'vitest';
import {composeErrorMessage} from './errors';
describe('composeErrorMessage',()=>{
 it('preserves recognized user-facing errors and never exposes arbitrary provider errors',()=>{
  expect(composeErrorMessage(new Error('Usage limit reached. Please try again later.'))).toBe('Usage limit reached. Please try again later.');
  expect(composeErrorMessage(new Error('Enter a prompt to get started.'))).toBe('Enter a prompt to get started.');
  expect(composeErrorMessage(new Error('secret provider response'))).toBe('Generation is temporarily unavailable. Please try again.');
 });
});
