import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaWallet, FaEthereum, FaExternalLinkAlt, FaTimes, FaCheck, FaCopy } from 'react-icons/fa';
import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi';
import { useMetaMask } from '../hooks/useMetaMask';

const WalletConnection = ({ isOpen, onClose, onConnected }) => {
  const {
    account,
    balance,
    chainId,
    isConnecting,
    error,
    isConnected,
    isMetaMaskInstalled,
    networkName,
    formattedAddress,
    formattedBalance,
    connect,
    disconnect,
    updateBalance,
    switchNetwork
  } = useMetaMask();

  const [showCopied, setShowCopied] = useState(false);
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [investmentMode, setInvestmentMode] = useState('usd'); // 'usd' or 'eth'

  // Call onConnected when wallet connects successfully
  useEffect(() => {
    if (isConnected && onConnected) {
      onConnected({
        account,
        balance,
        chainId,
        networkName
      });
    }
  }, [isConnected, account, balance, chainId, networkName, onConnected]);

  const handleConnect = async () => {
    const success = await connect();
    if (success) {
      // Auto close modal after successful connection
      setTimeout(() => onClose(), 1500);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    onClose();
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(account);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  };

  const handleSwitchToMainnet = () => {
    switchNetwork(1); // Ethereum Mainnet
  };

  const calculateEthAmount = (usdAmount) => {
    // Mock ETH price - in real app, get from API
    const ethPrice = 2000;
    return (usdAmount / ethPrice).toFixed(6);
  };

  const calculateUsdAmount = (ethAmount) => {
    const ethPrice = 2000;
    return (ethAmount * ethPrice).toFixed(2);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <h3 className="text-xl font-semibold text-gray-900 flex items-center">
              <FaWallet className="mr-2 text-primary-600" />
              Wallet Connection
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <FaTimes size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {!isMetaMaskInstalled ? (
              // MetaMask not installed
              <div className="text-center">
                <FiAlertCircle className="mx-auto text-4xl text-orange-500 mb-4" />
                <h4 className="text-lg font-semibold mb-2">MetaMask Required</h4>
                <p className="text-gray-600 mb-4">
                  Please install MetaMask to connect your wallet and invest in properties.
                </p>
                <a
                  href="https://metamask.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary inline-flex items-center"
                >
                  Install MetaMask
                  <FaExternalLinkAlt className="ml-2" size={14} />
                </a>
              </div>
            ) : !isConnected ? (
              // Not connected
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaWallet className="text-2xl text-primary-600" />
                </div>
                <h4 className="text-lg font-semibold mb-2">Connect Your Wallet</h4>
                <p className="text-gray-600 mb-6">
                  Connect with MetaMask to start investing in tokenized real estate properties.
                </p>
                
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                    <p className="text-red-700 text-sm">{error}</p>
                  </div>
                )}

                <button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className="btn btn-primary w-full flex items-center justify-center"
                >
                  {isConnecting ? (
                    <>
                      <FiRefreshCw className="mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <FaWallet className="mr-2" />
                      Connect MetaMask
                    </>
                  )}
                </button>
              </div>
            ) : (
              // Connected
              <div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center">
                    <FaCheck className="text-green-500 mr-2" />
                    <span className="text-green-700 font-medium">Wallet Connected</span>
                  </div>
                </div>

                {/* Wallet Info */}
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Wallet Address</label>
                    <div className="flex items-center mt-1">
                      <code className="bg-gray-100 px-3 py-2 rounded-lg text-sm flex-1 mr-2">
                        {formattedAddress}
                      </code>
                      <button
                        onClick={copyAddress}
                        className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                        title="Copy full address"
                      >
                        <FaCopy size={14} />
                      </button>
                    </div>
                    {showCopied && (
                      <p className="text-green-600 text-sm mt-1">Address copied to clipboard!</p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Balance</label>
                    <div className="flex items-center mt-1">
                      <FaEthereum className="text-gray-600 mr-2" />
                      <span className="font-mono text-lg">{formattedBalance} ETH</span>
                      <button
                        onClick={updateBalance}
                        className="ml-2 p-1 text-gray-500 hover:text-gray-700"
                        title="Refresh balance"
                      >
                        <FiRefreshCw size={14} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Network</label>
                    <div className="flex items-center mt-1">
                      <span className="text-sm">{networkName}</span>
                      {chainId !== 1 && (
                        <button
                          onClick={handleSwitchToMainnet}
                          className="ml-2 text-xs text-blue-600 hover:underline"
                        >
                          Switch to Mainnet
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Investment Section */}
                <div className="border-t pt-4">
                  <h5 className="font-medium mb-3">Investment Amount</h5>
                  
                  <div className="flex mb-3">
                    <button
                      onClick={() => setInvestmentMode('usd')}
                      className={`flex-1 py-2 px-3 text-sm rounded-l-lg border ${
                        investmentMode === 'usd'
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-gray-700 border-gray-300'
                      }`}
                    >
                      USD
                    </button>
                    <button
                      onClick={() => setInvestmentMode('eth')}
                      className={`flex-1 py-2 px-3 text-sm rounded-r-lg border-t border-r border-b ${
                        investmentMode === 'eth'
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-gray-700 border-gray-300'
                      }`}
                    >
                      ETH
                    </button>
                  </div>

                  <div className="relative mb-3">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                      {investmentMode === 'usd' ? '$' : 'Ξ'}
                    </span>
                    <input
                      type="number"
                      value={investmentAmount}
                      onChange={(e) => setInvestmentAmount(e.target.value)}
                      placeholder={investmentMode === 'usd' ? '10.00' : '0.005'}
                      step={investmentMode === 'usd' ? '0.01' : '0.0001'}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  {investmentAmount && (
                    <div className="text-sm text-gray-600 mb-4">
                      ≈ {investmentMode === 'usd' 
                        ? `${calculateEthAmount(investmentAmount)} ETH`
                        : `$${calculateUsdAmount(investmentAmount)} USD`
                      }
                    </div>
                  )}

                  <div className="space-y-2">
                    <button
                      className="btn btn-primary w-full"
                      disabled={!investmentAmount || parseFloat(investmentAmount) <= 0}
                    >
                      Invest Now
                    </button>
                    <button
                      onClick={handleDisconnect}
                      className="btn btn-outline w-full"
                    >
                      Disconnect Wallet
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default WalletConnection;