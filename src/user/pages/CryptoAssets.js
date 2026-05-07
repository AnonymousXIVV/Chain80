import React, { useContext, useState, useEffect } from 'react';
import { CryptoTable, TransactionTable } from '../components/Tables';
import { formatCurrency } from '../utils';
import { DataContext } from '../contexts/DataContext';
import { DepositModal, WithdrawModal } from '../components/Modals';

const CryptoAssets = () => {
  const { cryptoDataState, transactionDataState, cardDataState, currentUser, formatBalance } = useContext(DataContext);
  const [activeModal, setActiveModal] = useState(null);

  const [selectedAssetId, setSelectedAssetId] = useState('');
  const [convertFrom, setConvertFrom] = useState('');
  const [convertTo, setConvertTo] = useState('');
  const [convertAmount, setConvertAmount] = useState('');
  const [convertResult, setConvertResult] = useState(null);
  const [convertError, setConvertError] = useState('');

  useEffect(() => {
    if (cryptoDataState.length > 0) {
      if (!selectedAssetId) setSelectedAssetId(cryptoDataState[0].id);
      if (!convertFrom) setConvertFrom(cryptoDataState[0].id);
      if (!convertTo && cryptoDataState.length > 1) setConvertTo(cryptoDataState[1].id);
      else if (!convertTo) setConvertTo(cryptoDataState[0].id);
    }
  }, [cryptoDataState, selectedAssetId, convertFrom, convertTo]);

  useEffect(() => {
    if (!convertAmount || !convertFrom || !convertTo || !cryptoDataState.length) {
      setConvertResult(null);
      return;
    }
    const amount = parseFloat(convertAmount);
    if (isNaN(amount) || amount <= 0) { setConvertError('Enter a valid amount'); setConvertResult(null); return; }
    const fromAsset = cryptoDataState.find(a => a.id === convertFrom);
    const toAsset = cryptoDataState.find(a => a.id === convertTo);
    if (!fromAsset || !toAsset) return;
    if (!fromAsset.price || !toAsset.price) { setConvertError('Price data not available'); return; }
    setConvertError('');
    const usdValue = amount * fromAsset.price;
    const toAmount = usdValue / toAsset.price;
    setConvertResult({ toAmount, toAsset, fromAsset, usdValue, amount });
  }, [convertAmount, convertFrom, convertTo, cryptoDataState]);

  const totalCryptoBalance = cryptoDataState.reduce((acc, asset) => acc + (asset.balance * asset.price), 0);
  const totalFiatBalance = cardDataState.reduce((acc, card) => acc + card.balance, 0);

  const handleSwapAssets = () => {
    const tmp = convertFrom;
    setConvertFrom(convertTo);
    setConvertTo(tmp);
  };

  return (
    <div id="crypto-assets-page" className="page-content active">
        <div className="crypto-actions-grid">
            <div className="table-container p-6">
                <h3 className="text-xl font-bold mb-4">Wallet Actions</h3>
                <div className="balance-breakdown mb-4">
                    <div className="balance-breakdown-item">
                        <div className="breakdown-label"><i className="fas fa-coins text-accent-yellow"></i><span>Crypto Assets</span></div>
                        <div className="breakdown-value text-accent-yellow">{formatBalance(totalCryptoBalance)}</div>
                    </div>
                    <div className="balance-breakdown-item">
                        <div className="breakdown-label"><i className="fas fa-dollar-sign text-accent-green"></i><span>Fiat Balance</span></div>
                        <div className="breakdown-value text-accent-green">{formatBalance(totalFiatBalance)}</div>
                    </div>
                </div>
                <div className="form-group">
                    <label htmlFor="crypto-page-asset-select" className="form-label">Select Asset for Details</label>
                    <select id="crypto-page-asset-select" className="form-select" value={selectedAssetId} onChange={e => setSelectedAssetId(e.target.value)}>
                        {cryptoDataState.map(asset => (
                            <option key={asset.id} value={asset.id}>
                                {asset.asset} ({asset.ticker}) — {formatCurrency(asset.price, 'USD')}
                            </option>
                        ))}
                    </select>
                </div>
                {selectedAssetId && (() => {
                    const a = cryptoDataState.find(x => x.id === selectedAssetId);
                    if (!a) return null;
                    return (
                        <div className="asset-detail-row">
                            <div><span>Price: </span><strong>{formatCurrency(a.price, 'USD')}</strong></div>
                            <div><span>24h: </span><strong className={a.change >= 0 ? 'change-positive' : 'change-negative'}>{a.change >= 0 ? '+' : ''}{(a.change || 0).toFixed(2)}%</strong></div>
                            <div><span>Balance: </span><strong>{a.balance} {a.ticker}</strong></div>
                        </div>
                    );
                })()}
                <div className="flex gap-4">
                    <button className="btn-action btn-deposit" onClick={() => setActiveModal('deposit-modal')}><i className="fas fa-arrow-down text-sm mr-2"></i>Deposit</button>
                    <button className="btn-action btn-withdraw" onClick={() => setActiveModal('withdraw-modal')}><i className="fas fa-arrow-up text-sm mr-2"></i>Withdraw</button>
                </div>
            </div>

            <div className="table-container p-6">
                <h3 className="text-xl font-bold mb-4">Convert Assets</h3>
                <div className="convert-form-grid">
                    <div className="form-group mb-0">
                        <label className="form-label">From</label>
                        <select className="form-select" value={convertFrom} onChange={e => setConvertFrom(e.target.value)}>
                            {cryptoDataState.map(asset => (
                                <option key={asset.id} value={asset.id}>{asset.ticker} – {asset.asset}</option>
                            ))}
                        </select>
                    </div>
                    <button type="button" className="swap-button" onClick={handleSwapAssets}>
                        ⇆
                    </button>
                    <div className="form-group mb-0">
                        <label className="form-label">To</label>
                        <select className="form-select" value={convertTo} onChange={e => setConvertTo(e.target.value)}>
                            {cryptoDataState.map(asset => (
                                <option key={asset.id} value={asset.id}>{asset.ticker} – {asset.asset}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">Amount to Convert</label>
                    <input
                        type="number"
                        className="form-input"
                        placeholder="0.00"
                        value={convertAmount}
                        onChange={e => setConvertAmount(e.target.value)}
                        min="0"
                    />
                </div>

                {convertError && (
                    <div className="convert-error">{convertError}</div>
                )}

                {convertResult && !convertError && (
                    <div className="convert-result">
                        <div className="convert-amount">
                            {convertResult.amount} {convertResult.fromAsset.ticker} ≈ <strong>{convertResult.toAmount.toFixed(6)} {convertResult.toAsset.ticker}</strong>
                        </div>
                        <div className="convert-usd">
                            ≈ {formatCurrency(convertResult.usdValue, 'USD')} at live prices
                        </div>
                        <div className="convert-rates">
                            <span>1 {convertResult.fromAsset.ticker} = {formatCurrency(convertResult.fromAsset.price, 'USD')}</span>
                            <span>1 {convertResult.toAsset.ticker} = {formatCurrency(convertResult.toAsset.price, 'USD')}</span>
                        </div>
                    </div>
                )}

                <button
                    className={`btn-action btn-convert w-full ${(!convertResult || !!convertError) ? 'disabled' : ''}`}
                    disabled={!convertResult || !!convertError}
                >
                    Convert {convertAmount && convertFrom && convertTo ? `${convertAmount} ${cryptoDataState.find(a=>a.id===convertFrom)?.ticker || ''} → ${convertResult ? convertResult.toAmount.toFixed(6) : '…'} ${cryptoDataState.find(a=>a.id===convertTo)?.ticker || ''}` : 'Assets'}
                </button>
                <p className="convert-note">Prices update every 20s from live market data</p>
            </div>
        </div>

        <div id="crypto-assets-page-table-container">
            <CryptoTable data={cryptoDataState} />
        </div>
        <div id="crypto-assets-page-tx-table-container">
            <TransactionTable data={transactionDataState} />
        </div>

        <DepositModal activeModal={activeModal} setActiveModal={setActiveModal} cryptoData={cryptoDataState} currentUser={currentUser} />
        <WithdrawModal activeModal={activeModal} setActiveModal={setActiveModal} cryptoData={cryptoDataState} currentUser={currentUser} />
    </div>
  );
};

export default CryptoAssets;
