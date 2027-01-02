'use client';

import type {AgentProof as AgentProofType} from './proof/agent-proof';
import type {PullTheEdge as PullTheEdgeType} from './proof/pull-the-edge';
import type {Start as StartType} from './proof/start';
import type {ComponentWall as ComponentWallType} from './wall/component-wall';
import {nearPart} from '../loading/near-part';

/** The parts of the home page below the first screen. Their stylesheets are imported by the page. */
export const ComponentWall = nearPart(
  () => import('./wall/component-wall').then(part => part.ComponentWall),
  () => typeof window === 'undefined' ? (require('./wall/component-wall') as {ComponentWall: typeof ComponentWallType}).ComponentWall : null,
);
export const PullTheEdge = nearPart(
  () => import('./proof/pull-the-edge').then(part => part.PullTheEdge),
  () => typeof window === 'undefined' ? (require('./proof/pull-the-edge') as {PullTheEdge: typeof PullTheEdgeType}).PullTheEdge : null,
);
export const AgentProof = nearPart(
  () => import('./proof/agent-proof').then(part => part.AgentProof),
  () => typeof window === 'undefined' ? (require('./proof/agent-proof') as {AgentProof: typeof AgentProofType}).AgentProof : null,
);
export const Start = nearPart(
  () => import('./proof/start').then(part => part.Start),
  () => typeof window === 'undefined' ? (require('./proof/start') as {Start: typeof StartType}).Start : null,
);
