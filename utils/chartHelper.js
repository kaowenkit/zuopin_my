// utils/chartHelper.js

const { ChartJSNodeCanvas } = require('chartjs-node-canvas');
const { My_user, My_news, My_practices, My_office, D_question, D_answer } = require('../db/index.js');
const { sequelize } = require('../config/database');

const width = 800;
const height = 400;
const chartJSNodeCanvas = new ChartJSNodeCanvas({ width, height });

class ChartHelper {
    // 折线图 - 用户注册趋势
    static async generateLineChart() {
        try {
            // 从数据库获取用户注册数据
            const users = await My_user.findAll({
                attributes: [
                    [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
                    [sequelize.fn('COUNT', sequelize.col('id')), 'count']
                ],
                group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
                order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']],
                raw: true,
                logging: false
            });

            const labels = users.map(item => {
                const date = new Date(item.date);
                return `${date.getMonth() + 1}/${date.getDate()}`;
            });
            const data = users.map(item => item.count);

            const configuration = {
                type: 'line',
                data: {
                    labels: labels.length > 0 ? labels : ['暂无数据'],
                    datasets: [{
                        label: '用户注册趋势',
                        data: data.length > 0 ? data : [0],
                        borderColor: 'rgb(75, 192, 192)',
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                        tension: 0.1,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: '用户注册趋势图'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                stepSize: 1
                            }
                        }
                    }
                }
            };

            const image = await chartJSNodeCanvas.renderToBuffer(configuration);
            return image;
        } catch (error) {
            console.error('生成折线图错误:', error);
            throw error;
        }
    }

    // 饼状图 - 用户性别分布
    static async generatePieChart() {
        try {
            // 从数据库获取用户性别分布
            const genderData = await My_user.findAll({
                attributes: [
                    'sex',
                    [sequelize.fn('COUNT', sequelize.col('id')), 'count']
                ],
                group: ['sex'],
                raw: true,
                logging: false
            });

            const labels = genderData.map(item => {
                switch (item.sex) {
                    case 'M': return '男性';
                    case 'F': return '女性';
                    default: return '未知';
                }
            });
            const data = genderData.map(item => item.count);

            const configuration = {
                type: 'pie',
                data: {
                    labels: labels.length > 0 ? labels : ['暂无数据'],
                    datasets: [{
                        data: data.length > 0 ? data : [1],
                        backgroundColor: [
                            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
                            '#9966FF', '#FF9F40', '#C9CBCF'
                        ],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: '用户性别分布'
                        },
                        legend: {
                            position: 'right'
                        }
                    }
                }
            };

            const image = await chartJSNodeCanvas.renderToBuffer(configuration);
            return image;
        } catch (error) {
            console.error('生成饼状图错误:', error);
            throw error;
        }
    }

    // 长条图 - 办公室成员职位分布
    static async generateBarChart() {
        try {
            // 从数据库获取办公室成员职位数据
            const officeData = await My_office.findAll({
                attributes: [
                    'jub',
                    [sequelize.fn('COUNT', sequelize.col('id')), 'count']
                ],
                group: ['jub'],
                raw: true,
                logging: false
            });

            const labels = officeData.map(item => {
                switch (item.jub) {
                    case 'A': return '管理员';
                    case 'B': return '高级成员';
                    case 'C': return '普通成员';
                    case 'D': return '新成员';
                    default: return '其他';
                }
            });
            const data = officeData.map(item => item.count);

            const configuration = {
                type: 'bar',
                data: {
                    labels: labels.length > 0 ? labels : ['暂无数据'],
                    datasets: [{
                        label: '成员数量',
                        data: data.length > 0 ? data : [0],
                        backgroundColor: [
                            'rgba(255, 99, 132, 0.7)',
                            'rgba(54, 162, 235, 0.7)',
                            'rgba(255, 206, 86, 0.7)',
                            'rgba(75, 192, 192, 0.7)',
                            'rgba(153, 102, 255, 0.7)'
                        ],
                        borderColor: [
                            'rgba(255, 99, 132, 1)',
                            'rgba(54, 162, 235, 1)',
                            'rgba(255, 206, 86, 1)',
                            'rgba(75, 192, 192, 1)',
                            'rgba(153, 102, 255, 1)'
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: '办公室成员职位分布'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                stepSize: 1
                            }
                        }
                    }
                }
            };

            const image = await chartJSNodeCanvas.renderToBuffer(configuration);
            return image;
        } catch (error) {
            console.error('生成长条图错误:', error);
            throw error;
        }
    }

    // 获取统计数据
    static async getStatistics() {
        try {
            const [
                userCount,
                newsCount,
                practiceCount,
                officeCount,
                questionCount,
                answerCount
            ] = await Promise.all([
                My_user.count(),
                My_news.count(),
                My_practices.count(),
                My_office.count(),
                D_question.count(),
                D_answer.count()
            ]);

            return {
                userCount,
                newsCount,
                practiceCount,
                officeCount,
                questionCount,
                answerCount
            };
        } catch (error) {
            console.error('获取统计数据错误:', error);
            throw error;
        }
    }
}

module.exports = ChartHelper;