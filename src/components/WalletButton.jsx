import { useState } from 'react';
import { FaWallet, FaCheck, FaEthereum } from 'react-icons/fa';
import { FiChevronDown } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useMetaMask } from '../hooks/useMetaMask';
import WalletConnection from './WalletConnection';

const WalletButton = () => {
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  const { 
    isConnected, 
    formattedAddress, 
    formattedBalance, 
    networkName,
    disconnect,
    account
  } = useMetaMask();

  const handleWalletClick = () => {
    if (isConnected) {
      setIsDropdownOpen(!isDropdownOpen);
    } else {
      setIsWalletModalOpen(true);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    setIsDropdownOpen(false);
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(account);
    setIsDropdownOpen(false);
  };

  return (
    <>
      <div className="relative">
        <button
          onClick={handleWalletClick}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
            isConnected
              ? 'bg-green-100 text-green-700 hover:bg-green-200'
              : 'bg-primary-600 text-white hover:bg-primary-700'
          }`}
        >
          {isConnected ? (
            <>
              <FaCheck size={16} />
              <span className="hidden sm:inline">{formattedAddress}</span>
              <FiChevronDown size={16} />
            </>
          ) : (
            <>
              <FaWallet size={16} />
              <span className="hidden sm:inline">Connect</span>
            </>
          )}
        </button>

        <AnimatePresence>
          {isDropdownOpen && isConnected && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Wallet Connected</h3>
                  <div className="flex items-center text-green-600">
                    <FaCheck size={14} />
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wide">Address</label>
                    <button
                      onClick={copyAddress}
                      className="w-full text-left p-2 bg-gray-50 rounded text-sm font-mono hover:bg-gray-100 transition-colors"
                      title="Click to copy full address"
                    >
                      {formattedAddress}
                    </button>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <label className="text-xs text-gray-500 uppercase tracking-wide">Balance</label>
                      <div className="flex items-center mt-1">
                        <FaEthereum className="text-gray-600 mr-1" size={14} />
                        <span className="font-mono text-sm">{formattedBalance} ETH</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <label className="text-xs text-gray-500 uppercase tracking-wide">Network</label>
                      <div className="text-sm">{networkName}</div>
                    </div>
                  </div>
                </div>

                <div className="border-t mt-4 pt-4 space-y-2">
                  <button
                    onClick={() => {
                      setIsWalletModalOpen(true);
                      setIsDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded transition-colors"
                  >
                    Manage Investments
                  </button>
                  <button
                    onClick={handleDisconnect}
                    className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    Disconnect Wallet
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isDropdownOpen && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsDropdownOpen(false)}
          />
        )}
      </div>

      <WalletConnection 
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        onConnected={(walletInfo) => {
          console.log('Wallet connected:', walletInfo);
        }}
      />
    </>
  );
};

export default WalletButton;