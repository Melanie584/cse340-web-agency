import { getAllServices } from '../models/serviceModel.js';

export const getHomePage = (req, res) => {
  res.render('index');
};

export const getServicesPage = async (req, res, next) => {
    try {
        const services = await getAllServices();
        res.render('services', { services });
    } catch (error) {
        next(error);
    }
};

export const getPortfolioPage = (req, res) => {
  res.render('portfolio');
};

export const getAboutPage = (req, res) => {
  res.render('about');
};

export const getLoginRegisterPage = (req, res) => {
  res.render('login-register');
};

