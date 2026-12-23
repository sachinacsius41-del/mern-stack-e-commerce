import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import App from './App.jsx';
import { store } from './store/store.js';
import SmoothScroll from './components/common/SmoothScroll.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <SmoothScroll>
          <App />

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                borderRadius: '4px',
                background: '#171717',
                color: '#fff',
                fontSize: '13px',
              },
            }}
          />
        </SmoothScroll>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
);