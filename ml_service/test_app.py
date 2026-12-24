import unittest
from app import app


class TestMLService(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_health_check(self):
        res = self.client.get('/')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data['status'], 'Healthy')

    def test_recommend_endpoint(self):
        res = self.client.post('/recommend', json={'symptoms': ['fever', 'cough']})
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(isinstance(data, list))
        self.assertGreater(len(data), 0)


if __name__ == '__main__':
    unittest.main()
