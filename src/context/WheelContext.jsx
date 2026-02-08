import { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

// Phases of The Wheel
export const PHASES = {
    SELLING_PUT: 'selling_put',
    HOLDING_STOCK: 'holding_stock',
    SELLING_CALL: 'selling_call',
    COMPLETED: 'completed'
};

// Transaction types
export const TRANSACTION_TYPES = {
    SELL_PUT: 'sell_put',
    PUT_EXPIRED: 'put_expired',
    ASSIGNED: 'assigned',
    SELL_CALL: 'sell_call',
    CALL_EXPIRED: 'call_expired',
    SHARES_CALLED_AWAY: 'shares_called_away',
    BUY_STOCK: 'buy_stock'
};

// Phase display info
export const PHASE_INFO = {
    [PHASES.SELLING_PUT]: {
        label: 'Selling Puts',
        description: 'Collecting premium while waiting to buy',
        color: 'profit',
        step: 1
    },
    [PHASES.HOLDING_STOCK]: {
        label: 'Holding Shares',
        description: 'Assigned - now holding 100 shares',
        color: 'neutral',
        step: 2
    },
    [PHASES.SELLING_CALL]: {
        label: 'Selling Calls',
        description: 'Collecting premium while waiting to sell',
        color: 'action',
        step: 3
    },
    [PHASES.COMPLETED]: {
        label: 'Completed',
        description: 'Wheel cycle complete',
        color: 'profit',
        step: 0
    }
};

const STORAGE_KEY = 'wheellog_data';

// Initial state
const initialState = {
    wheels: [],
    activeWheelId: null
};

// Load from localStorage
const loadFromStorage = () => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            return JSON.parse(data);
        }
    } catch (e) {
        console.error('Failed to load from localStorage:', e);
    }
    return initialState;
};

// Save to localStorage
const saveToStorage = (state) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
        console.error('Failed to save to localStorage:', e);
    }
};

// Calculate cost basis for a wheel
export const calculateCostBasis = (wheel) => {
    const sharesPerContract = wheel.sharesPerContract || 100;

    if (!wheel.assignmentPrice) {
        // Not yet assigned - show potential cost basis at lowest put strike
        const putTransactions = wheel.transactions.filter(
            t => t.type === TRANSACTION_TYPES.SELL_PUT
        );
        if (putTransactions.length === 0) return null;

        const lowestStrike = Math.min(...putTransactions.map(t => t.strikePrice));
        const totalPremium = putTransactions.reduce(
            (sum, t) => sum + (t.premium * t.contracts * sharesPerContract), 0
        );
        return lowestStrike - (totalPremium / sharesPerContract);
    }

    // Assigned - calculate actual cost basis
    const assignmentCost = wheel.assignmentPrice * sharesPerContract * wheel.contracts;
    const totalPremium = wheel.transactions
        .filter(t => [TRANSACTION_TYPES.SELL_PUT, TRANSACTION_TYPES.SELL_CALL].includes(t.type))
        .reduce((sum, t) => sum + (t.premium * t.contracts * sharesPerContract), 0);

    return (assignmentCost - totalPremium) / (sharesPerContract * wheel.contracts);
};

// Calculate total premium collected
export const calculateTotalPremium = (wheel) => {
    const sharesPerContract = wheel.sharesPerContract || 100;
    return wheel.transactions
        .filter(t => [TRANSACTION_TYPES.SELL_PUT, TRANSACTION_TYPES.SELL_CALL].includes(t.type))
        .reduce((sum, t) => sum + (t.premium * t.contracts * sharesPerContract), 0);
};

// Reducer function
function wheelReducer(state, action) {
    let newState;

    switch (action.type) {
        case 'CREATE_WHEEL': {
            const newWheel = {
                id: uuidv4(),
                ticker: action.payload.ticker.toUpperCase(),
                createdAt: new Date().toISOString(),
                phase: PHASES.SELLING_PUT,
                transactions: [],
                contracts: action.payload.contracts || 1,
                sharesPerContract: action.payload.sharesPerContract || 100,
                assignmentPrice: null,
                notes: ''
            };
            newState = {
                ...state,
                wheels: [...state.wheels, newWheel],
                activeWheelId: newWheel.id
            };
            break;
        }

        case 'ADD_TRANSACTION': {
            const { wheelId, transaction } = action.payload;
            newState = {
                ...state,
                wheels: state.wheels.map(wheel => {
                    if (wheel.id !== wheelId) return wheel;

                    const newTransaction = {
                        ...transaction,
                        id: uuidv4(),
                        date: transaction.date || new Date().toISOString()
                    };

                    let newPhase = wheel.phase;
                    let assignmentPrice = wheel.assignmentPrice;

                    // Handle phase transitions
                    if (transaction.type === TRANSACTION_TYPES.ASSIGNED) {
                        newPhase = PHASES.HOLDING_STOCK;
                        assignmentPrice = transaction.strikePrice;
                    } else if (transaction.type === TRANSACTION_TYPES.BUY_STOCK) {
                        newPhase = PHASES.HOLDING_STOCK;
                        assignmentPrice = transaction.price;
                    } else if (transaction.type === TRANSACTION_TYPES.SELL_CALL && wheel.phase === PHASES.HOLDING_STOCK) {
                        newPhase = PHASES.SELLING_CALL;
                    } else if (transaction.type === TRANSACTION_TYPES.SHARES_CALLED_AWAY) {
                        newPhase = PHASES.COMPLETED;
                    } else if (transaction.type === TRANSACTION_TYPES.CALL_EXPIRED) {
                        newPhase = PHASES.HOLDING_STOCK;
                    } else if (transaction.type === TRANSACTION_TYPES.PUT_EXPIRED) {
                        newPhase = PHASES.SELLING_PUT;
                    }

                    return {
                        ...wheel,
                        phase: newPhase,
                        assignmentPrice,
                        transactions: [...wheel.transactions, newTransaction]
                    };
                })
            };
            break;
        }

        case 'DELETE_WHEEL': {
            newState = {
                ...state,
                wheels: state.wheels.filter(w => w.id !== action.payload),
                activeWheelId: state.activeWheelId === action.payload ? null : state.activeWheelId
            };
            break;
        }

        case 'SET_ACTIVE_WHEEL': {
            newState = {
                ...state,
                activeWheelId: action.payload
            };
            break;
        }

        case 'RESTART_WHEEL': {
            newState = {
                ...state,
                wheels: state.wheels.map(wheel => {
                    if (wheel.id !== action.payload) return wheel;
                    return {
                        ...wheel,
                        phase: PHASES.SELLING_PUT,
                        assignmentPrice: null
                    };
                })
            };
            break;
        }

        case 'UPDATE_WHEEL_NOTES': {
            newState = {
                ...state,
                wheels: state.wheels.map(wheel => {
                    if (wheel.id !== action.payload.wheelId) return wheel;
                    return {
                        ...wheel,
                        notes: action.payload.notes
                    };
                })
            };
            break;
        }

        case 'IMPORT_WHEEL': {
            const wheelData = action.payload;
            const newWheel = {
                id: uuidv4(),
                ticker: wheelData.ticker.toUpperCase(),
                createdAt: new Date().toISOString(),
                phase: wheelData.phase || PHASES.SELLING_PUT,
                transactions: (wheelData.transactions || []).map(tx => ({
                    ...tx,
                    id: uuidv4(),
                    date: tx.date || new Date().toISOString()
                })),
                contracts: wheelData.contracts || 1,
                sharesPerContract: wheelData.sharesPerContract || 100,
                assignmentPrice: wheelData.assignmentPrice || null,
                notes: wheelData.notes || 'Imported from CSV'
            };
            newState = {
                ...state,
                wheels: [...state.wheels, newWheel],
                activeWheelId: newWheel.id
            };
            break;
        }

        case 'LOAD_DEMO_DATA': {
            const demoWheels = action.payload;
            newState = {
                ...state,
                wheels: [...state.wheels, ...demoWheels],
                activeWheelId: demoWheels[0]?.id || state.activeWheelId
            };
            break;
        }

        case 'CLEAR_ALL_DATA': {
            newState = {
                wheels: [],
                activeWheelId: null
            };
            break;
        }

        default:
            return state;
    }

    saveToStorage(newState);
    return newState;
}

// Context
const WheelContext = createContext(null);

// Provider component
export function WheelProvider({ children }) {
    const [state, dispatch] = useReducer(wheelReducer, null, loadFromStorage);

    // Get active wheel
    const activeWheel = state.wheels.find(w => w.id === state.activeWheelId);

    // Actions
    const createWheel = (ticker, contracts = 1, sharesPerContract = 100) => {
        dispatch({ type: 'CREATE_WHEEL', payload: { ticker, contracts, sharesPerContract } });
    };

    const addTransaction = (wheelId, transaction) => {
        dispatch({ type: 'ADD_TRANSACTION', payload: { wheelId, transaction } });
    };

    const deleteWheel = (wheelId) => {
        dispatch({ type: 'DELETE_WHEEL', payload: wheelId });
    };

    const setActiveWheel = (wheelId) => {
        dispatch({ type: 'SET_ACTIVE_WHEEL', payload: wheelId });
    };

    const restartWheel = (wheelId) => {
        dispatch({ type: 'RESTART_WHEEL', payload: wheelId });
    };

    const updateNotes = (wheelId, notes) => {
        dispatch({ type: 'UPDATE_WHEEL_NOTES', payload: { wheelId, notes } });
    };

    const loadDemoData = (demoWheels) => {
        dispatch({ type: 'LOAD_DEMO_DATA', payload: demoWheels });
    };

    const clearAllData = () => {
        dispatch({ type: 'CLEAR_ALL_DATA' });
    };

    const importWheel = (wheelData) => {
        dispatch({ type: 'IMPORT_WHEEL', payload: wheelData });
    };

    return (
        <WheelContext.Provider value={{
            wheels: state.wheels,
            activeWheel,
            activeWheelId: state.activeWheelId,
            createWheel,
            addTransaction,
            deleteWheel,
            setActiveWheel,
            restartWheel,
            updateNotes,
            loadDemoData,
            clearAllData,
            importWheel,
            calculateCostBasis,
            calculateTotalPremium
        }}>
            {children}
        </WheelContext.Provider>
    );
}

// Hook
export function useWheel() {
    const context = useContext(WheelContext);
    if (!context) {
        throw new Error('useWheel must be used within a WheelProvider');
    }
    return context;
}
