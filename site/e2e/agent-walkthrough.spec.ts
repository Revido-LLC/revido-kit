import {expect,test} from '@playwright/test';
import {projectsAgentPrompt} from '../src/features/home/agent-start';
import { expectCopied } from './clipboard';

test('the walkthrough offers starter commands and a copyable prompt with reduced motion', async ({page,context}) => {
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:375,height:700});
  await page.goto('/#coding-agent-walkthrough');
  const walkthrough = page.getByRole('region',{name:'Build with the agent you already use.'});
  await expect(walkthrough.getByRole('link',{name:'Get the starter'})).toHaveAttribute('href','https://github.com/Revido-LLC/revido-kit-starter-public');
  await expect(walkthrough.getByRole('link',{name:'Read the agent guide'})).toHaveAttribute('href','/docs#coding-agents');
  await expect(walkthrough.getByRole('button',{name:'Play walkthrough'})).toBeVisible();
  await expect(walkthrough.getByRole('tabpanel')).toContainText('pnpm install --frozen-lockfile');
  const setup = walkthrough.getByRole('tab',{name:'Set up'});
  await expect(async () => {
    await setup.click();
    await expect(setup).toBeFocused({timeout:1000});
  }).toPass();
  await page.keyboard.press('ArrowRight');
  await expect(walkthrough.getByRole('tab',{name:'Prompt'})).toHaveAttribute('aria-selected','true');
  await expectCopied(page, () => walkthrough.getByRole('button',{name:/^(Copy example prompt|Copied)/}).click(), text => expect(text).toBe(projectsAgentPrompt));
  await walkthrough.getByRole('tab',{name:'Verify'}).click();
  await expect(walkthrough.getByRole('tabpanel')).toContainText('pnpm check');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('the walkthrough plays on scroll and can be paused', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  const walkthrough = page.getByRole('region',{name:'Build with the agent you already use.'});
  await expect(walkthrough.getByRole('button',{name:'Play walkthrough'})).toBeAttached();
  await walkthrough.scrollIntoViewIfNeeded();
  await expect(walkthrough.getByRole('button',{name:'Pause walkthrough'})).toBeVisible();
  await expect(walkthrough.getByRole('tab',{name:'Prompt'})).toHaveAttribute('aria-selected','true',{timeout:7000});
  await walkthrough.getByRole('button',{name:'Pause walkthrough'}).click();
  await expect(walkthrough.getByRole('button',{name:'Play walkthrough'})).toBeVisible();
  await expect(walkthrough.getByRole('tab',{name:'Prompt'})).toHaveAttribute('aria-selected','true');
});
