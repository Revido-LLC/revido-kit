'use client';

import {Avatar, Icon} from '@revido/kit';
import {Mail, MessageCircle} from 'lucide-react';
import type {Item} from './data';

const channelIcon = {chat: MessageCircle, email: Mail};
export const channelName = {chat: 'Chat', email: 'Email'};
/** The picture of a person, with a mark for the channel they write on. */
export const Person = ({item, size = 'xl'}: {item: Item; size?: 'xl' | '2xl'}) => <Avatar size={size} name={item.name}
  badge={<span className={`flex size-full items-center justify-center ${item.channel === 'chat' ? 'bg-success text-success-foreground' : 'bg-primary text-primary-foreground'}`}><Icon as={channelIcon[item.channel]} size="xs" tone="inherit" /></span>} badgeLabel={channelName[item.channel]} />;
