from fastapi import APIRouter, Body

from fastapi.params import Body
from typing import List

from gztprocessor.state_managers.person_state_manager import PersonStateManager
import gztprocessor.gazette_processors.person_gazette_processor as person_gazette_processor
import gztprocessor.database_handlers.person_database_handler as person_database
import gztprocessor.database_handlers.transaction_database_handler as trans_database
import gztprocessor.csv_writer as csv_writer
from routes.state_router import create_state_routes
import utils as utils

person_router = APIRouter()
person_state_manager = PersonStateManager()

person_router.include_router(create_state_routes("person", person_state_manager))

@person_router.get("/person/{date}/{gazette_number}")
def get_contents_of_person_gazette(gazette_number: str, date: str):
    """
    Return the predicted transactions from a person gazette.
    """
    try:
        data = utils.load_person_gazette_data_from_JSON(gazette_number, date)
        transactions = person_gazette_processor.process_person_gazette(gazette_number, date, data)
        trans_database.create_record(gazette_number,"person","-", date)
        return transactions
    except FileNotFoundError:
        # Create a record even if file is missing to allow starting from scratch
        empty_data = {"transactions": {"moves": [], "adds": [], "terminates": [], "renames": []}}
        trans_database.create_record(gazette_number, "person", "-", date, empty_data)
        return empty_data


@person_router.post("/person/{date}/{gazette_number}")
def create_state_from_person_gazette(date: str, gazette_number: str, payload: dict = Body(...)):
    """
    Apply user-reviewed transactions and save new state snapshot.
    """
    try:
        transactions = payload.get("transactions", {})

        person_database.apply_transactions_to_db(gazette_number, date, transactions)
        csv_writer.generate_person_csvs(gazette_number, date, transactions)
        return {
            "message": f"State updated for amendment gazette {gazette_number} on {date}"
        }
    except FileNotFoundError:
        return {
            "error": f"Gazette file for {gazette_number}, {date} not found."
        }
    
    