import axios from 'axios';
import { baseUrl } from './baseUrl';
import { Store } from '../Redux/Store.js';
import { logout } from '../Redux/Slices/UserSlice.jsx';

class OrderService {
  constructor(baseUrl) {
    this.api = axios.create({
      baseURL: baseUrl + 'order/',
      timeout: 5000,
      withCredentials: true,
    });
  
    this.api.interceptors.response.use(
    (response) => response, 
    (error) => {
      if (error?.response && error.response?.status === 401) {
        console.warn('Unauthorized! Logging out user...');
        Store.dispatch(logout()); // Dispatch logout action
      }
      return Promise.reject(error); // Reject error for further handling
    }
  );
  }

  addOrder = async (data) => {
    // { allitemsbycanteen}
    try {
      const response = await this.api.post('create', data);
      console.log('orderApi/addOrder: ', response);
      if (response) {
        return response?.data?.data;
        // orders array of user_id,canteen_id,item
      }
      return false;
    } catch (error) {
      console.log('orderApi/addOrder: ', error);
      throw error;
    }
  };

  updateOrder = async (data) => {
    console.log(data);
    // _id:order_id, status
    try {
      const response = await this.api.patch(`update/${data?._id}`, data);
      console.log('orderApi/updateOrder: ', response);
      if (response) {
        return response?.data?.data?.updatedcanteen;
      } else return false;
    } catch (error) {
      console.log('orderApi/updateOrder: ', error);
      throw error;
    }
  };

  getOrder = async (data) => {
    const query = Object.fromEntries(
      Object.entries(data).filter(([_, v]) => v !== '')
    );
    try {
      const response = await this.api.get('all', { params: query });
      console.log('orderApi/getOrder: ', response);
      if (response) {
        return response?.data?.data;
        //array of orders( user, canteen, status,fooditems,timestamps)
      }
    } catch (error) {
      console.log('orderApi/getOrder: ', error);
      throw error;
    }
  };
}

const orderService = new OrderService(baseUrl);

export default orderService;
