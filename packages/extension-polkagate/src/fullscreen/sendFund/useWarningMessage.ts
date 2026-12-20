// Copyright 2019-2026 @polkadot/extension-polkagate authors & contributors
// SPDX-License-Identifier: Apache-2.0

import type { FetchedBalance } from '@polkadot/extension-polkagate/src/util/types';
import type { TransferType, ParaspellFees } from './types';

import { useMemo } from 'react';

import { BN } from '@polkadot/util';

import { useTranslation } from '../../hooks';

export default function useWarningMessage (
  amountAsBN: BN | undefined,
  assetToTransfer: FetchedBalance | undefined,
  decimal: number | undefined,
  transferType: TransferType,
  originFee: ParaspellFees['originFee'] | undefined
): string | undefined {
  const { t } = useTranslation();

  return useMemo(() => {
    if (transferType !== 'All' && amountAsBN && decimal && assetToTransfer && originFee) {
      // sufficient comes from the SDK dry-run and already accounts for the
      // correct fee asset, so we never mix denominations here.
      if (!originFee.sufficient) {
        return t('There is no sufficient transferable balance!');
      }

      const balanceAfterBN = new BN(originFee.balanceAfter.toString());
      const ed = assetToTransfer.ED ?? new BN(0);

      if (balanceAfterBN.lt(ed) && balanceAfterBN.gt(new BN(0))) {
        return t('This transaction will drop your balance below the Existential Deposit threshold, risking account reaping.');
      }
    }

    return undefined;
  }, [transferType, amountAsBN, decimal, assetToTransfer, originFee, t]);
}
