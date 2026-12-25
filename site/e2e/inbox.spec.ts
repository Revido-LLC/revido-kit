import {expect,test,type Page} from '@playwright/test';

const open = async (page: Page, width: number, height: number) => {
  await page.setViewportSize({width,height});
  await page.goto('/playground?show=inbox&screen=1');
  await expect(page.locator('[data-playground][data-ready=true]')).toBeVisible({timeout:60_000});
};
const conversation = (page: Page, name: string) => page.getByRole('grid',{name:'Conversations'}).getByRole('row',{name:new RegExp(name)});

test('an email is opened, its prepared reply edited and sent', async ({page}) => {
  await open(page,1440,900);
  await conversation(page,'Riverside Cycling Club').click();
  const thread = page.getByRole('region',{name:'Conversation with Riverside Cycling Club'});
  await expect(thread.getByRole('heading',{name:'Spring check for twelve bikes'})).toBeAttached();
  const messages = thread.getByRole('article');
  const before = await messages.count();
  await thread.getByRole('button',{name:'Edit'}).click();
  const reply = thread.getByRole('textbox',{name:'Reply',exact:true});
  await expect(reply).toContainText('Which day suits the club best?');
  await reply.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.type(' Costa');
  await thread.getByRole('button',{name:'Send'}).click();
  await expect(messages).toHaveCount(before + 1);
  await expect(messages.last()).toContainText('Ines Costa');
  await expect(messages.last()).toContainText('Which day suits the club best?');
  // The composer is empty again, so nothing can be sent twice.
  await expect(reply).not.toContainText('Hi Joris');
  await expect(thread.getByRole('button',{name:'Send'})).toBeDisabled();
});

test('on a phone the open conversation can be opened again, and search can find nothing', async ({page}) => {
  await open(page,390,844);
  for (let time = 0; time < 2; time++) {
    await conversation(page,'Hanna Vos').click();
    await expect(page.getByRole('region',{name:'Conversation with Hanna Vos'})).toBeVisible();
    await page.getByRole('button',{name:'Back to the inbox'}).click();
  }
  await page.getByRole('searchbox',{name:'Search the inbox'}).fill('zebra');
  await expect(page.getByText('Nothing found.')).toBeVisible();
});
